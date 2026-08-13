// backend/models/OtpVerification.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const OtpVerification = sequelize.define('OtpVerification', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        email: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        phone: {
            type: DataTypes.STRING(20),
            allowNull: true
        },
        otp: {
            type: DataTypes.STRING(6),
            allowNull: false
        },
        verified: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        expiresAt: {
            type: DataTypes.DATE,
            allowNull: false
        },
        purpose: {
            type: DataTypes.STRING(50),
            allowNull: true,
            defaultValue: 'contract_sign'
        }
    }, {
        tableName: 'otp_verifications',
        timestamps: true
    });

    return OtpVerification;
};
