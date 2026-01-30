export interface Employee {
  bsn: string,
  dateOfBirth: string,
  email: string,
  firstName: string,
  gender: string,
  id: string,
  lastName: string,
  permissions:
  {
    action: string,
    description: string,
    id: string,
    resource: string
  }[]
  ,
  phoneNumber: string,
  role: string,
  userId: string,
  isTwoFactorEnabled?: boolean
}