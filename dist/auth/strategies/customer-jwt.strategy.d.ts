import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Model } from 'mongoose';
import { Customer } from '../schemas/customer.schema';
declare const CustomerJwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class CustomerJwtStrategy extends CustomerJwtStrategy_base {
    private readonly configService;
    private readonly customerModel;
    constructor(configService: ConfigService, customerModel: Model<Customer>);
    validate(payload: {
        sub: string;
        email: string;
    }): Promise<import("mongoose").Document<unknown, {}, Customer, {}, import("mongoose").DefaultSchemaOptions> & Customer & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
}
export {};
