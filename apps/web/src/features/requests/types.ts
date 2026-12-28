export type CustomerDetails = {
  name: string;
  company: string;
  email: string;
};

export type Customer = CustomerDetails & {
  id: string;
  createdAt: Date;
};

export type Video = {
  id: string;
  length: string;
  receivedAt: Date;
  watched: boolean;
};

export type Request = {
  id: string;
  customer: Customer;
  question: string;
  link: string;
  createdAt: Date;
  active: boolean;
  videos: Video[];
};

// How a request is stored: it only points to its customer.
export type SavedRequest = Omit<Request, 'customer'> & { customerId: string };
