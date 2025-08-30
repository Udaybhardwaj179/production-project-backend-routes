import sequelize from "../index.js";
import { Model, DataTypes, Sequelize } from "sequelize";

class UserOtp extends Model {}

UserOtp.init(
  {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      otp: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: () => new Date(Date.now() + 15 * 60 * 1000), // 15 minutes from now
      },
      verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      type: {
        type: DataTypes.INTEGER, // 0 - register , 1 - forgotPassword
        allowNull: false, 
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      }
  },
  {
    sequelize,
    underscored: true,
    tableName: "user_otp",
    modelName: "userOtp",
  }
);

export default UserOtp;



