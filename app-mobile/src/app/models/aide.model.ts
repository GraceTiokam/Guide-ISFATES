import { CodePays } from './pays.model';

export interface QuestionReponse {
  pays: CodePays;
  question: string;
  reponse: string;
}

export interface Contact {
  nom: string;
  role: string;
  pays: CodePays;
  email: string;
  telephone: string | null;
}

export interface TermeGlossaire {
  terme: string;
  definition: string;
}

export interface Aide {
  questions: QuestionReponse[];
  contacts: Contact[];
  glossaire: TermeGlossaire[];
}
