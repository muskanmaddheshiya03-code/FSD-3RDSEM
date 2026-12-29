# Assignment 4: Railway Ticket Booking GraphQL API

## Objective
Build a multi-relational GraphQL API using Express and `express-graphql` to manage trains, passengers, and ticket bookings with nested queries, enums, and seat-availability validation.

## How to Run
```bash
npm install
npm start
```
Open `http://localhost:4001/graphql` (GraphiQL enabled).

## Sample Queries & Mutations
```graphql
query {
  searchTrains(source: "Mumbai", destination: "Delhi") {
    id
    trainNumber
    name
    availableSeats
  }
}

query {
  bookingByPNR(pnr: "PNR1001") {
    pnr
    seatClass
    status
    train { name source destination }
    passenger { name age }
  }
}

mutation {
  bookTicket(input: {
    trainId: "T1",
    passengerName: "Riya",
    passengerAge: 21,
    seatClass: AC_2
  }) {
    pnr
    status
    train { name availableSeats }
    passenger { name bookings { pnr status } }
  }
}

mutation {
  cancelTicket(pnr: "PNR1002") {
    pnr
    status
    train { name availableSeats }
  }
}
```
