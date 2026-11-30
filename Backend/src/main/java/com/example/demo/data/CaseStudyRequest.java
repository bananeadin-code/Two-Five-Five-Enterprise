package com.example.demo.data;

import java.util.List;

/**
 * Datos que el frontend envia para crear o editar un proyecto.
 *
 * Se usa un DTO en lugar de recibir la entidad directamente porque el frontend
 * manda el id de la categoria (categoryId, un texto como "desarrollo") y no el
 * objeto completo.
 *
 * slug es opcional en el envio: si no viene, el backend lo genera a partir del
 * titulo. Todo lo demas que en la interfaz no admite null es obligatorio.
 */
public record CaseStudyRequest(
        String slug,
        String title,
        String client,
        Integer year,
        String categoryId,
        String domain,
        String summary,
        String challenge,
        String solution,
        String result,
        List<String> stack,
        Boolean featured,
        String cover
) {
}
