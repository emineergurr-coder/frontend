export type Category = string;

export interface User {
  _id: string;
  name: string;
  email: string;
}

export interface CampusEvent {
  _id: string;
  title: string;
  category: Category;
  date: string;
  time: string;
  location: string;
  description: string;
  capacity: number;
  owner?: string | User;
}