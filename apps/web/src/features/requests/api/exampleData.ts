import type { Customer, SavedRequest } from '../types';

// Example data for trying the screens. Delete this file when the real API is connected.

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

export function newLink() {
  return `${window.location.origin}/r/${crypto.randomUUID()}`;
}

// Open /?empty to see the app as someone who just signed up, or /?many for 100 customers.
const options = new URLSearchParams(window.location.search);

const exampleCustomers: Customer[] = [
  {
    id: '11',
    name: 'Anna',
    company: 'Bakery website',
    email: 'anna@example.com',
    createdAt: daysAgo(20),
  },
  {
    id: '12',
    name: 'Jack',
    company: 'Gym app',
    email: '',
    createdAt: daysAgo(3),
  },
  {
    id: '13',
    name: 'Maria',
    company: 'Online shop',
    email: 'maria@example.com',
    createdAt: daysAgo(9),
  },
  {
    id: '14',
    name: 'Tom',
    company: 'Law firm',
    email: '',
    createdAt: daysAgo(6),
  },
];

const exampleRequests: SavedRequest[] = [
  {
    id: '1',
    customerId: '11',
    question: 'Where does the page break?',
    link: newLink(),
    createdAt: daysAgo(2),
    active: true,
    videos: [
      { id: '1a', length: '2:14', receivedAt: daysAgo(0), watched: false },
      { id: '1b', length: '0:48', receivedAt: daysAgo(1), watched: false },
    ],
  },
  {
    id: '2',
    customerId: '12',
    question: 'How do you book a class?',
    link: newLink(),
    createdAt: daysAgo(3),
    active: true,
    videos: [],
  },
  {
    id: '3',
    customerId: '13',
    question: 'What happens when you try to pay?',
    link: newLink(),
    createdAt: daysAgo(9),
    active: true,
    videos: [
      { id: '3a', length: '3:05', receivedAt: daysAgo(8), watched: false },
    ],
  },
  {
    id: '4',
    customerId: '11',
    question: 'Which photos should we change?',
    link: newLink(),
    createdAt: daysAgo(20),
    active: false,
    videos: [
      { id: '4a', length: '1:32', receivedAt: daysAgo(18), watched: true },
    ],
  },
  {
    id: '5',
    customerId: '14',
    question: 'Can you show me how you use the old contact form?',
    link: newLink(),
    createdAt: daysAgo(6),
    active: true,
    videos: [],
  },
];

const names = ['Ben', 'Carla', 'David', 'Emma', 'Finn', 'Zoë', 'Hugo', 'Ida', 'Lena', 'Omar', 'Paula', 'Sam'];
const companies = ['Dentist', 'Travel blog', 'Hotel', 'Bike shop', 'Restaurant', 'Yoga studio', 'Museum', 'Bookshop'];

const manyCustomers: Customer[] = names.flatMap((name, i) =>
  companies.map((company, j) => ({
    id: `many-${i}-${j}`,
    name,
    company,
    email: '',
    createdAt: daysAgo(10 + i * 8 + j),
  })),
);

const manyRequests = manyCustomers.map((customer, i): SavedRequest => ({
  id: `request-${customer.id}`,
  customerId: customer.id,
  question: 'Can you show me what goes wrong?',
  link: newLink(),
  createdAt: customer.createdAt,
  active: i % 2 === 0,
  videos:
    i % 2 === 0
      ? []
      : [
          {
            id: `video-${customer.id}`,
            length: '1:10',
            receivedAt: customer.createdAt,
            watched: true,
          },
        ],
}));

export type Data = { customers: Customer[]; requests: SavedRequest[] };

export function getStartData(): Data {
  if (options.has('empty')) return { customers: [], requests: [] };
  if (options.has('many')) {
    return {
      customers: [...exampleCustomers, ...manyCustomers],
      requests: [...exampleRequests, ...manyRequests],
    };
  }
  return { customers: exampleCustomers, requests: exampleRequests };
}
