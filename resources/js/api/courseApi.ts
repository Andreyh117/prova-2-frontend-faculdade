import { createCrudApi } from "./crudApi"
import type { Course, CourseCreate } from "../types/models"

export const courseApi = createCrudApi<Course, CourseCreate>("courses")
