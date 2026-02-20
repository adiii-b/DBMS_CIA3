export interface Seat {
    row: string;
    number: number;
    status: 'available' | 'booked' | 'selected';
    type: 'standard' | 'premium';
    price: number;
}
