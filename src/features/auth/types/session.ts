export interface Session {
  user: {
    id: string;
    name: string;
    email: string;
    createdAt: Date;
  };
}
