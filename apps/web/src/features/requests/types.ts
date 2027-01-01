export type CustomerDetails = {
  name: string;
  company: string;
  email: string;
};

export type Customer = {
  id: string;
  name: string;
  company: string | null;
  email: string | null;
  createdAt: Date;
};

export type Recording = {
  id: string;
  length: number | null;
  uploadedAt: Date;
  watchedAt: Date | null;
};

export type Question = {
  id: string;
  text: string;
  createdAt: Date;
  recordings: Recording[];
};

export type Request = {
  id: string;
  customer: Pick<Customer, 'id' | 'name' | 'company'>;
  link: string;
  turnedOffAt: Date | null;
  createdAt: Date;
  questions: Question[];
};
