export interface Drone {
  id: string
  name: string
  battery: number
  online: boolean
  location: string
}

export enum Commands {
  takeoff = "takeoff", 
  land = "land", 
  return_home = "return_home"
}