import { Document } from 'mongoose';
export declare class Testimonial extends Document {
    customerName: string;
    review: string;
    rating: number;
    image: string;
}
export declare const TestimonialSchema: import("mongoose").Schema<Testimonial, import("mongoose").Model<Testimonial, any, any, any, any, any, Testimonial>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Testimonial, Document<unknown, {}, Testimonial, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Testimonial & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: import("mongoose").SchemaDefinitionProperty<import("mongoose").Types.ObjectId, Testimonial, Document<unknown, {}, Testimonial, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Testimonial & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    image?: import("mongoose").SchemaDefinitionProperty<string, Testimonial, Document<unknown, {}, Testimonial, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Testimonial & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    customerName?: import("mongoose").SchemaDefinitionProperty<string, Testimonial, Document<unknown, {}, Testimonial, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Testimonial & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    review?: import("mongoose").SchemaDefinitionProperty<string, Testimonial, Document<unknown, {}, Testimonial, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Testimonial & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    rating?: import("mongoose").SchemaDefinitionProperty<number, Testimonial, Document<unknown, {}, Testimonial, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Testimonial & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Testimonial>;
