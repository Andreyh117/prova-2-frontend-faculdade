import clientApi from "./_clientApi"
import type { Course } from "../types/models"

// N×N usuário ↔ curso, do lado do usuário do token

export const listMyCoursesApi = async (): Promise<Course[]> => {
    const { data } = await clientApi.get<Course[]>("/me/courses")
    return data
}

export const enrollApi = async (courseIds: number[]): Promise<Course[]> => {
    const { data } = await clientApi.post<Course[]>("/me/courses", courseIds)
    return data
}

export const unenrollApi = async (courseId: number): Promise<void> => {
    await clientApi.delete(`/me/courses/${courseId}`)
}
