
import type { Driver } from './data';

export interface AdminUser {
    type: 'admin';
    data: {
        email: string | null;
    };
}

export interface DriverUser {
    type: 'driver';
    data: Driver;
}
