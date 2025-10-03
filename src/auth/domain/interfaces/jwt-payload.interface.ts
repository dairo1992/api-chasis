export interface JwtPayload {
    sub: number; // Subject (user ID)
    uuid: string; // User UUID
    email: string;
    companyId: number;
    companyUuid: string;
    // Puedes añadir roles o permisos aquí si lo deseas
}
