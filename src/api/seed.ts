import type { Centre, DiningHall, Meal } from './types'

// Demo data. Names and prices are made up for the mock API.

export const centres: Centre[] = [
  { id: 'pamba', name: 'Pamba Pilgrim Centre' },
  { id: 'nilakkal', name: 'Nilakkal Pilgrim Centre' },
]

export const diningHalls: DiningHall[] = [
  { id: 'pamba-main', centreId: 'pamba', name: 'Main Dining Hall' },
  { id: 'pamba-riverside', centreId: 'pamba', name: 'Riverside Dining Hall' },
  { id: 'nilakkal-guest-house', centreId: 'nilakkal', name: 'Guest House Dining Hall' },
  { id: 'nilakkal-base-camp', centreId: 'nilakkal', name: 'Base Camp Dining Hall' },
]

export const meals: Meal[] = [
  { id: 'pamba-breakfast', centreId: 'pamba', name: 'Breakfast', price: 40, isActive: true },
  { id: 'pamba-lunch-thali', centreId: 'pamba', name: 'Veg Lunch Thali', price: 60, isActive: true },
  { id: 'pamba-dinner', centreId: 'pamba', name: 'Dinner', price: 50, isActive: true },
  { id: 'pamba-idli-sambar', centreId: 'pamba', name: 'Idli Sambar', price: 35, isActive: true },
  { id: 'pamba-masala-dosa', centreId: 'pamba', name: 'Masala Dosa', price: 45, isActive: true },
  { id: 'pamba-curd-rice', centreId: 'pamba', name: 'Curd Rice', price: 40, isActive: true },
  { id: 'pamba-kanji-payar', centreId: 'pamba', name: 'Kanji and Payar', price: 30, isActive: true },
  { id: 'pamba-tea-snack', centreId: 'pamba', name: 'Evening Tea and Snack', price: 20, isActive: true },
  { id: 'pamba-festival-lunch', centreId: 'pamba', name: 'Festival Lunch Sadya', price: 120, isActive: false },

  { id: 'nilakkal-breakfast', centreId: 'nilakkal', name: 'Breakfast', price: 40, isActive: true },
  { id: 'nilakkal-lunch-thali', centreId: 'nilakkal', name: 'Veg Lunch Thali', price: 60, isActive: true },
  { id: 'nilakkal-dinner', centreId: 'nilakkal', name: 'Dinner', price: 50, isActive: true },
  { id: 'nilakkal-puttu-kadala', centreId: 'nilakkal', name: 'Puttu and Kadala Curry', price: 45, isActive: true },
  { id: 'nilakkal-appam-stew', centreId: 'nilakkal', name: 'Appam and Vegetable Stew', price: 55, isActive: true },
  { id: 'nilakkal-lemon-rice', centreId: 'nilakkal', name: 'Lemon Rice', price: 40, isActive: true },
  { id: 'nilakkal-chapati-kurma', centreId: 'nilakkal', name: 'Chapati and Veg Kurma', price: 50, isActive: true },
  { id: 'nilakkal-payasam', centreId: 'nilakkal', name: 'Payasam', price: 25, isActive: false },
]
