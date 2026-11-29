# Despliegue del frontend en AWS (S3 + CloudFront + GitHub Actions)

Guía para montar desde la consola de AWS la infraestructura del sitio y conectar el despliegue automático. Al terminar, cada push a `main` que toque `twofivefive_client/` publica el sitio solo.

```
GitHub Actions ──(OIDC, credenciales temporales)──► S3 privado ◄──(OAC)── CloudFront ──► visitante
                                                                    │
                                                                    ├─ función spa-rewrite (rutas de Angular)
                                                                    └─ política de cabeceras de seguridad
```

Archivos de esta carpeta:

| Archivo | Dónde se usa |
|---|---|
| `cloudfront-spa-rewrite.js` | Paso 2: CloudFront → Functions |
| `iam-deploy-policy.json` | Paso 6: IAM → Policies |
| `iam-trust-policy.json` | Paso 7: IAM → Roles |

Valores que irás anotando:

| Valor | Ejemplo | Lo obtienes en |
|---|---|---|
| ID de cuenta | `123456789012` | Menú de tu usuario, arriba a la derecha |
| Nombre del bucket | `twofivefive-site-prod` | Paso 1 |
| ID de la distribución | `E1ABCDEF2GHIJ` | Paso 4 |
| Dominio de CloudFront | `d1234abcd.cloudfront.net` | Paso 4 |
| ARN del rol | `arn:aws:iam::123456789012:role/github-deploy-twofivefive-site` | Paso 7 |

---

## 0. Antes de empezar

- Trabaja con un **usuario de IAM con MFA**, no con el usuario raíz de la cuenta.
- Usa la región **us-east-1 (N. Virginia)**. CloudFront es global, pero los certificados para tu dominio deben crearse ahí, así que conviene tener todo en la misma región.
- Crea una alerta de costes: **Billing → Budgets → Create budget → Monthly cost budget**, por ejemplo de 5 USD, con aviso a tu correo. Con este tráfico el coste será de centavos, pero la alerta te avisa si algo se configura mal.

## 1. Bucket de S3

**S3 → Create bucket**

- **Bucket name**: `twofivefive-site-prod`. El nombre debe ser único en todo AWS; si está ocupado, añade un sufijo.
- **Region**: `us-east-1`.
- **Object Ownership**: *ACLs disabled*.
- **Block Public Access**: deja **todo bloqueado**. Solo CloudFront podrá leer el bucket.
- **Bucket Versioning**: opcional. Si lo activas, crea después una regla de ciclo de vida que borre las versiones antiguas a los 30 días.
- **Default encryption**: *SSE-S3*.

No actives *Static website hosting*. CloudFront leerá el bucket de forma privada.

## 2. Función de rutas

**CloudFront → Functions → Create function**

1. **Name**: `twofivefive-spa-rewrite`. **Runtime**: `cloudfront-js-2.0`.
2. En la pestaña **Build**, borra el código de ejemplo, pega el contenido de `cloudfront-spa-rewrite.js` y pulsa **Save changes**.
3. Pestaña **Test**: tipo *Viewer request*, URL `/servicios`, **Test function**. El resultado debe mostrar `"uri": "/index.html"`. Prueba también `/chunk-ABC.js`, que debe quedarse igual.
4. Pestaña **Publish**: **Publish function**.

Qué hace: si la ruta no termina en un archivo (`/servicios`, `/casos/mi-caso`), CloudFront entrega `index.html` y Angular decide qué página mostrar.

## 3. Cabeceras de seguridad

**CloudFront → Policies → Response headers → Create response headers policy**

- **Name**: `twofivefive-security-headers`.
- **Security headers**: marca cada una y activa **Origin override** en todas.
  - **Strict-Transport-Security**: `max-age` 31536000, *includeSubDomains* activado, *preload* desactivado.
  - **X-Content-Type-Options**: activado (`nosniff`).
  - **X-Frame-Options**: `DENY`.
  - **Referrer-Policy**: `strict-origin-when-cross-origin`.
  - **X-XSS-Protection**: déjalo desactivado, está obsoleto.
  - **Content-Security-Policy**, en una sola línea:

    ```
    frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; img-src 'self' data:; font-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; manifest-src 'self'; upgrade-insecure-requests
    ```

- **Custom headers → Add header**: name `Permissions-Policy`, value `camera=(), microphone=(), geolocation=(), payment=(), usb=()`, *Origin override* activado.

**No añadas `script-src` ni `default-src` a esta CSP.** Angular ya incluye en `index.html` su propia CSP con los hashes exactos de sus scripts (`autoCsp`). El navegador aplica las dos políticas a la vez, así que un `script-src 'self'` aquí bloquearía el script de arranque de Angular y la página se quedaría en blanco.

## 4. Distribución de CloudFront

**CloudFront → Distributions → Create distribution**

La consola usa un asistente de 4 pasos con valores recomendados. Varias opciones que necesitamos no aparecen en él y se configuran **después**, editando la distribución (4.2).

### 4.1 Asistente

**Step 1 – Get started**
- **Distribution name**: `twofivefive-site-distribution`.
- **Distribution type**: *Single website configuration*.
- Si aparece un campo de dominio (Route 53), déjalo vacío. Se configura en la sección 10.
- Si pide un plan de precio, el plan *Free* o el de pago por uso son suficientes.

**Step 2 – Specify origin**
- **Origin type**: *Amazon S3*.
- **S3 origin**: **Browse S3** y elige tu bucket (`twofivefive-site-prod.s3.us-east-1.amazonaws.com`). No uses un endpoint que contenga `website`.
- Marca **Allow private S3 bucket access to CloudFront** (*recommended*). Crea el acceso privado (OAC) y actualiza la política del bucket automáticamente.
- **Origin settings** y **Cache settings**: deja los recomendados.

**Step 3 – Enable security**
- Si el plan incluye AWS WAF sin coste, acéptalo. Si muestra un precio mensual, elige *Do not enable security protections* por ahora.

**Step 4 – Review and create** → **Create distribution**.

### 4.2 Ajustes después de crearla

1. **General → Settings → Edit**
   - **Default root object**: `index.html`.
   - **Price class**: *Use North America and Europe*, si está disponible en tu plan. Incluye México.
2. **Behaviors →** selecciona `Default (*)` **→ Edit**
   - **Viewer protocol policy**: *Redirect HTTP to HTTPS*.
   - **Allowed HTTP methods**: *GET, HEAD*.
   - **Cache policy**: *CachingOptimized*.
   - **Response headers policy**: `twofivefive-security-headers`.
   - **Function associations → Viewer request**: *CloudFront Functions* → `twofivefive-spa-rewrite`.
3. **Comprueba la política del bucket** en **S3 → tu bucket → Permissions → Bucket policy**. Debe mencionar `cloudfront.amazonaws.com` y el ARN de tu distribución. Si está vacía, en la distribución ve a **Origins →** tu origen **→ Edit**, pulsa **Copy policy** y pégala en el bucket.

Anota el **Distribution ID** (empieza por `E`) y el **Distribution domain name** (`dxxxx.cloudfront.net`). Los cambios tardan unos minutos en desplegarse.

## 5. Proveedor OIDC de GitHub

**IAM → Identity providers → Add provider**

- **Provider type**: *OpenID Connect*.
- **Provider URL**: `https://token.actions.githubusercontent.com`.
- **Audience**: `sts.amazonaws.com`.

Solo se crea una vez por cuenta y sirve para todos los repositorios.

## 6. Política de permisos del despliegue

**IAM → Policies → Create policy → JSON**

1. Pega el contenido de `iam-deploy-policy.json`.
2. Sustituye `TU_BUCKET`, `TU_ACCOUNT_ID` y `TU_DISTRIBUTION_ID` por tus valores.
3. **Policy name**: `TwoFiveFiveSiteDeploy`.

Esta política solo permite listar y escribir en ese bucket e invalidar esa distribución. Ni siquiera puede leer otros buckets.

## 7. Rol que asume GitHub Actions

**IAM → Roles → Create role**

1. **Trusted entity type**: *Custom trust policy*. Pega `iam-trust-policy.json` y sustituye `TU_ACCOUNT_ID`.
2. **Add permissions**: marca `TwoFiveFiveSiteDeploy`.
3. **Role name**: `github-deploy-twofivefive-site`.
4. Al crearlo, abre el rol y copia su **ARN**.

La política de confianza solo deja usar el rol a GitHub Actions del repositorio `bananeadin-code/Two-Five-Five-Enterprise` cuando el job corre en el entorno `production`.

**Formato del `sub`.** GitHub incluye en el token los identificadores numéricos del propietario y del repositorio:

```
repo:bananeadin-code@246899438/Two-Five-Five-Enterprise@1472327192:environment:production
```

El formato antiguo, sin los `@números` (`repo:bananeadin-code/Two-Five-Five-Enterprise:environment:production`), ya no coincide y provoca `Not authorized to perform sts:AssumeRoleWithWebIdentity`. Los identificadores protegen frente a alguien que recree un usuario o repositorio con el mismo nombre. Si movéis el repositorio a otra cuenta u organización, cambiarán, y habrá que actualizar esta línea.

Para ver el `sub` exacto que envía GitHub, añade temporalmente este paso al job `deploy`, antes de `configure-aws-credentials`. Imprime solo datos públicos del token, no el token completo:

```yaml
- name: Show OIDC claims (temporal)
  run: |
    TOKEN=$(curl -sS -H "Authorization: bearer $ACTIONS_ID_TOKEN_REQUEST_TOKEN" \
      "$ACTIONS_ID_TOKEN_REQUEST_URL&audience=sts.amazonaws.com" | jq -r .value)
    PAYLOAD=$(echo "$TOKEN" | cut -d. -f2 | tr '_-' '/+')
    while [ $(( ${#PAYLOAD} % 4 )) -ne 0 ]; do PAYLOAD="$PAYLOAD="; done
    echo "$PAYLOAD" | base64 -d | jq '{sub, aud, repository, environment}'
```

## 8. Configuración en GitHub

En el repositorio, **Settings**:

1. **Environments → New environment** → `production`.
   - **Deployment branches and tags**: *Selected branches* → `main`.
   - Opcional: **Required reviewers**, si queréis aprobar cada despliegue a mano.
2. **Secrets and variables → Actions → Variables → New repository variable**. Crea cuatro variables; ninguna es secreta:

   | Name | Value |
   |---|---|
   | `AWS_REGION` | `us-east-1` |
   | `AWS_ROLE_ARN` | El ARN del paso 7 |
   | `S3_BUCKET` | El nombre del paso 1 |
   | `CLOUDFRONT_DISTRIBUTION_ID` | El ID del paso 4 |

## 9. Primer despliegue y comprobaciones

Haz push a `main` o ve a **Actions → Deploy client → Run workflow**. El workflow:

1. Ejecuta `npm ci` y `npm run check` (formato, lint, tipos, tests y build). Si algo falla, no despliega.
2. Sube los archivos con hash con caché de un año, `brand/` con caché de un día e `index.html` sin caché.
3. Invalida la caché de CloudFront.

Comprueba en `https://dxxxx.cloudfront.net`:

- La página carga y, al recargar en `/servicios` o en un caso, no aparece ningún error.
- En la consola del navegador no hay errores de CSP.
- Las cabeceras están presentes:

  ```bash
  curl -sI https://dxxxx.cloudfront.net/servicios | grep -iE "strict-transport|content-security|x-frame|permissions-policy"
  ```

- El bucket no es accesible directamente. Esto debe responder `403 AccessDenied`:

  ```bash
  curl -sI https://twofivefive-site-prod.s3.us-east-1.amazonaws.com/index.html | head -1
  ```

El formulario de contacto mostrará "No pudimos enviar tu mensaje" con el correo directo hasta que el backend esté publicado (paso 2 del plan, `/api/*`).

## Problemas frecuentes

| Síntoma | Causa probable |
|---|---|
| `AccessDenied` en el sitio | Falta la política del bucket del paso 4, o tiene otro ID de distribución |
| `AccessDenied` solo al recargar `/servicios` | La función no está asociada como *Viewer request*, o no está publicada |
| El workflow falla en *configure-aws-credentials* con `Not authorized to perform sts:AssumeRoleWithWebIdentity` | El `sub` de la política de confianza no coincide (repositorio, mayúsculas o entorno distinto de `production`), o falta el proveedor OIDC |
| El workflow falla al subir a S3 con `AccessDenied` | La política del rol tiene otro nombre de bucket |
| La página sale en blanco | Revisa la consola del navegador: casi siempre es una CSP con `script-src` o `default-src` añadida en el paso 3 |
| Los cambios tardan en verse | Comprueba que el paso de invalidación terminó bien en el workflow |

## 10. Cuando tengáis dominio

1. **Certificate Manager (us-east-1) → Request certificate** para `twofivefive.mx` y `www.twofivefive.mx`, validado por DNS.
2. En la distribución: **Alternate domain names** con los dos dominios y el certificado nuevo.
3. En tu DNS, crea un registro que apunte el dominio a `dxxxx.cloudfront.net`. Con Route 53 es un registro *Alias*; en otros proveedores, un CNAME para `www`.
4. En el server, cambia `CORS_ALLOWED_ORIGINS` al dominio nuevo.
