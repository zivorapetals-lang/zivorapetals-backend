import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order } from '../orders/schemas/order.schema';
import { Product } from '../products/schemas/product.schema';
import { Category } from '../categories/schemas/category.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<Order>,
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
    @InjectModel(Category.name) private readonly categoryModel: Model<Category>,
  ) { }

  /**
   * Aggregates inventory counts, order status counts, and revenue calculations for the admin dashboard.
   */
  async getMetrics() {
    const [
      totalOrders,
      paidOrders,
      pendingVerifications,
      totalProducts,
      totalCategories,
    ] = await Promise.all([
      this.orderModel.countDocuments().exec(),
      this.orderModel.countDocuments({ paymentStatus: 'Paid' }).exec(),
      this.orderModel.countDocuments({ paymentStatus: 'Pending Verification' }).exec(),
      this.productModel.countDocuments().exec(),
      this.categoryModel.countDocuments().exec(),
    ]);

    // Calculate total revenue from orders with paymentStatus = Paid
    const revenueAggregate = await this.orderModel
      .aggregate([
        { $match: { paymentStatus: 'Paid' } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
          },
        },
      ])
      .exec();

    const totalRevenue =
      revenueAggregate.length > 0 ? revenueAggregate[0].totalRevenue : 0;

    // Fetch the list of orders waiting for screenshot verification for the quick actions panel
    const pendingVerificationOrders = await this.orderModel
      .find({ paymentStatus: 'Pending Verification' })
      .sort({ createdAt: -1 })
      .limit(5)
      .exec();

    return {
      totalOrders,
      paidOrders,
      pendingVerifications,
      totalProducts,
      totalCategories,
      totalRevenue,
      pendingVerificationOrders,
    };
  }
}
