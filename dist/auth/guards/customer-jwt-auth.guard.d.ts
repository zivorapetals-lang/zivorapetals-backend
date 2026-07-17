declare const CustomerJwtAuthGuard_base: import("@nestjs/passport").Type<import("@nestjs/passport").IAuthGuard>;
export declare class CustomerJwtAuthGuard extends CustomerJwtAuthGuard_base {
}
declare const OptionalCustomerJwtAuthGuard_base: import("@nestjs/passport").Type<import("@nestjs/passport").IAuthGuard>;
export declare class OptionalCustomerJwtAuthGuard extends OptionalCustomerJwtAuthGuard_base {
    handleRequest(err: any, user: any, info: any): any;
}
export {};
