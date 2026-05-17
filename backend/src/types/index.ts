export {};

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        name: string;
        role: string;
        organizationId: string;
        organization: {
          id: string;
          name: string;
          plan: string;
          currency: string;
          country: string;
        };
      };
    }
  }
}
