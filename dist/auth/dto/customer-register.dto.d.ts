declare class CustomerShippingAddressDto {
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    pincode?: string;
    landmark?: string;
}
export declare class CustomerRegisterDto {
    email: string;
    password: string;
    name: string;
    mobile: string;
    shippingAddress?: CustomerShippingAddressDto;
}
export {};
