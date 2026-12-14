import UserModel from '../app/Models/UserModel.js'
import AddressModel from '../app/Models/AddressModel.js'
import CourseModel from '../app/Models/CourseModel.js'
import CourseUserModel from '../app/Models/CourseUserModel.js'
import MessageModel from '../app/Models/MessageModel.js'

export default function initRelations() {
    // 1×N: um usuário tem muitos endereços
    UserModel.hasMany(AddressModel, { foreignKey: 'id_user', as: 'addresses' })
    AddressModel.belongsTo(UserModel, { foreignKey: 'id_user', as: 'user' })

    // N×N: usuário ↔ curso, pela pivô course_user
    UserModel.belongsToMany(CourseModel, { through: CourseUserModel, foreignKey: 'id_user', otherKey: 'id_course', as: 'courses' })
    CourseModel.belongsToMany(UserModel, { through: CourseUserModel, foreignKey: 'id_course', otherKey: 'id_user', as: 'users' })

    // Mensagens do chat: de um usuário, numa sala (curso)
    MessageModel.belongsTo(UserModel, { foreignKey: 'id_user', as: 'user' })
    MessageModel.belongsTo(CourseModel, { foreignKey: 'id_course', as: 'course' })
}
