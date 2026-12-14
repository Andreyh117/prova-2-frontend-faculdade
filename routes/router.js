import express, { Router } from 'express'
import fileUpload from 'express-fileupload'

import MetricsMiddleware from '../app/Http/Middlewares/MetricsMiddleware.js'
import ParseCookiesMiddleware from '../app/Http/Middlewares/ParseCookiesMiddleware.js'
import AuthMiddleware from '../app/Http/Middlewares/AuthMiddleware.js'
import VerifyImageMiddleware from '../app/Http/Middlewares/VerifyImageMiddleware.js'
import ErrorHandlerMiddleware from '../app/Http/Middlewares/ErrorHandlerMiddleware.js'

import LoginController from '../app/Http/Controllers/Auth/LoginController.js'
import MetricsController from '../app/Http/Controllers/MetricsController.js'
import NotFoundController from '../app/Http/Controllers/NotFoundController.js'

import CreateUserController from '../app/Http/Controllers/UserApi/CreateUserController.js'
import ListUserController from '../app/Http/Controllers/UserApi/ListUserController.js'
import GetUserController from '../app/Http/Controllers/UserApi/GetUserController.js'

import GetMeController from '../app/Http/Controllers/MeApi/GetMeController.js'
import UpdateMeController from '../app/Http/Controllers/MeApi/UpdateMeController.js'
import DeleteMeController from '../app/Http/Controllers/MeApi/DeleteMeController.js'
import UploadPictureController from '../app/Http/Controllers/MeApi/UploadPictureController.js'
import GetPictureController from '../app/Http/Controllers/MeApi/GetPictureController.js'

import ListMyAddressController from '../app/Http/Controllers/AddressApi/ListMyAddressController.js'
import GetMyAddressController from '../app/Http/Controllers/AddressApi/GetMyAddressController.js'
import CreateMyAddressController from '../app/Http/Controllers/AddressApi/CreateMyAddressController.js'
import UpdateMyAddressController from '../app/Http/Controllers/AddressApi/UpdateMyAddressController.js'
import DeleteMyAddressController from '../app/Http/Controllers/AddressApi/DeleteMyAddressController.js'

import ListCourseController from '../app/Http/Controllers/CourseApi/ListCourseController.js'
import GetCourseController from '../app/Http/Controllers/CourseApi/GetCourseController.js'
import CreateCourseController from '../app/Http/Controllers/CourseApi/CreateCourseController.js'
import UpdateCourseController from '../app/Http/Controllers/CourseApi/UpdateCourseController.js'
import DeleteCourseController from '../app/Http/Controllers/CourseApi/DeleteCourseController.js'

import ListMyCoursesController from '../app/Http/Controllers/EnrollmentApi/ListMyCoursesController.js'
import EnrollController from '../app/Http/Controllers/EnrollmentApi/EnrollController.js'
import UnenrollController from '../app/Http/Controllers/EnrollmentApi/UnenrollController.js'

import SearchUserController from '../app/Http/Controllers/SearchApi/SearchUserController.js'

/**
 * Rotas da API, SEM prefixo: o Nginx recebe /api/... e repassa ao Node sem o /api.
 * Público: POST /login, POST /users (cadastro) e GET /metrics (só a data-network alcança).
 * Todo o resto passa pelo AuthMiddleware (JWT do cookie auth_token).
 */
const router = Router()

router.use(MetricsMiddleware)
router.use(express.json())
router.use(express.urlencoded({ extended: true }))
router.use(ParseCookiesMiddleware)
router.use(fileUpload({ limits: { fileSize: 5 * 1024 * 1024 } }))

router.post('/login', LoginController)
router.post('/users', CreateUserController)
router.get('/metrics', MetricsController)

router.use(AuthMiddleware)

router.get('/users', ListUserController)
router.get('/users/:id', GetUserController)

router.get('/me', GetMeController)
router.put('/me', UpdateMeController)
router.delete('/me', DeleteMeController)
router.post('/me/picture', VerifyImageMiddleware, UploadPictureController)
router.get('/me/picture', GetPictureController)

router.get('/me/addresses', ListMyAddressController)
router.get('/me/addresses/:id', GetMyAddressController)
router.post('/me/addresses', CreateMyAddressController)
router.put('/me/addresses/:id', UpdateMyAddressController)
router.delete('/me/addresses/:id', DeleteMyAddressController)

router.get('/me/courses', ListMyCoursesController)
router.post('/me/courses', EnrollController)
router.delete('/me/courses/:id', UnenrollController)

router.get('/courses', ListCourseController)
router.get('/courses/:id', GetCourseController)
router.post('/courses', CreateCourseController)
router.put('/courses/:id', UpdateCourseController)
router.delete('/courses/:id', DeleteCourseController)

router.get('/search/users', SearchUserController)

router.use(NotFoundController)
router.use(ErrorHandlerMiddleware)

export default router
