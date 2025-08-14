
import { createContext, useContext, useState } from "react"

const LocationContext = createContext()

export const useLocation = () => {
  const context = useContext(LocationContext)
  if (!context) {
    throw new Error("useLocation must be used within a LocationProvider")
  }
  return context
}

export const LocationProvider = ({ children }) => {
  const [location, setLocation] = useState(null)
  const [locationError, setLocationError] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by this browser"))
        return
      }

      setIsLoading(true)
      setLocationError(null)

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: new Date(),
          }

          setLocation(newLocation)
          setIsLoading(false)
          resolve(newLocation)
        },
        (error) => {
          let errorMessage = "Unable to get location"

          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = "Location access denied by user"
              break
            case error.POSITION_UNAVAILABLE:
              errorMessage = "Location information unavailable"
              break
            case error.TIMEOUT:
              errorMessage = "Location request timed out"
              break
            default:
              errorMessage = "An unknown error occurred"
              break
          }

          setLocationError(errorMessage)
          setIsLoading(false)
          reject(new Error(errorMessage))
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000, // 1 minute
        },
      )
    })
  }

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3 // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180
    const φ2 = (lat2 * Math.PI) / 180
    const Δφ = ((lat2 - lat1) * Math.PI) / 180
    const Δλ = ((lon2 - lon1) * Math.PI) / 180

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    return R * c // Distance in meters
  }

  const isWithinPerimeter = (workplaceLocation, perimeter) => {
    if (!location || !workplaceLocation) return false

    const distance = calculateDistance(
      location.latitude,
      location.longitude,
      workplaceLocation.coordinates[1], // latitude
      workplaceLocation.coordinates[0], // longitude
    )

    return distance <= perimeter
  }

  const value = {
    location,
    locationError,
    isLoading,
    getCurrentLocation,
    calculateDistance,
    isWithinPerimeter,
  }

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>
}
