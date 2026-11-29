import { type Observable } from 'rxjs';

export interface ContactRequest {
  readonly services: readonly string[];
  readonly serviceLabels: readonly string[];
  readonly budget: string | null;
  readonly budgetLabel: string | null;
  readonly name: string;
  readonly email: string;
  readonly company: string | null;
  readonly message: string;
}

export abstract class ContactGateway {
  abstract send(request: ContactRequest): Observable<void>;
}
