'use strict';

/** @type {import('sequelize-cli').Migration} */
export default {
  async up(queryInterface, Sequelize) {
    await queryInterface.removeColumn('review', 'clubuserId');

    await queryInterface.addColumn('review', 'userId', {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'user',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });

    await queryInterface.addColumn('review', 'clubId', {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'club',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });

    await queryInterface.addColumn('review', 'bookId', {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'book',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    }
    );

    await queryInterface.addColumn('review', 'reviewTitle', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: ''
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('review', 'userId');
    await queryInterface.removeColumn('review', 'clubId');
    await queryInterface.removeColumn('review', 'bookId');
  }
};
