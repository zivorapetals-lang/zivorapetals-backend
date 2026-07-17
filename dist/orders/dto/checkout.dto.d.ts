declare class CustomerDetailsDto {
    name: string;
    mobile: string;
    email?: string;
}
declare class ShippingAddressDto {
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
    landmark?: string;
}
export declare class CheckoutDto {
    customerDetails: CustomerDetailsDto;
    shippingAddress: ShippingAddressDto;
    notes?: string;
    paymentScreenshot: string;
}
export {};
