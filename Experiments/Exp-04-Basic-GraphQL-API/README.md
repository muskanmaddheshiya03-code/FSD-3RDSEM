# Experiment 4: Basic GraphQL API

## Aim
Set up a basic GraphQL API using `express` and `express-graphql` with GraphiQL enabled.

## How to Run
```bash
npm install
npm start
```
Open `http://localhost:4000/graphql` in your browser.

## Sample Query
```graphql
{
  hello
  students {
    id
    name
    course
    age
  }
}
```

## Sample Mutation
```graphql
mutation {
  addStudent(name: "Priya", course: "B.Tech CSE", age: 19) {
    id
    name
  }
}
```
