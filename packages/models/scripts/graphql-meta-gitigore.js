const meta = {
  __schema: {
    queryType: {
      name: "Query",
    },
    mutationType: {
      name: "Mutation",
    },
    subscriptionType: null,
    types: [
      {
        kind: "OBJECT",
        name: "Query",
        description:
          "The root query type which gives access points into the data universe.",
        fields: [
          {
            name: "query",
            description:
              "Exposes the root query type nested one level down. This is helpful for Relay 1\nwhich can only query top level fields if they are in a particular form.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "Query",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "nodeId",
            description:
              "The root query type must be a `Node` to work well with Relay 1 mutations. This just resolves to `query`.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "Fetches an object given its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description: "The globally unique `ID`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "INTERFACE",
              name: "Node",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allActors",
            description:
              "Reads and enables pagination through a set of `Actor`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Actor`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "ActorsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "ActorCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "ActorsConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allActorInfos",
            description:
              "Reads and enables pagination through a set of `ActorInfo`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `ActorInfo`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "ActorInfosOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[NATURAL]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "ActorInfoCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "ActorInfosConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allAddresses",
            description:
              "Reads and enables pagination through a set of `Address`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Address`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "AddressesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "AddressCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "AddressesConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allCategories",
            description:
              "Reads and enables pagination through a set of `Category`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Category`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CategoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "CategoryCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CategoriesConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allCities",
            description:
              "Reads and enables pagination through a set of `City`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `City`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CitiesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "CityCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CitiesConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allCountries",
            description:
              "Reads and enables pagination through a set of `Country`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Country`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CountriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "CountryCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CountriesConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allCustomers",
            description:
              "Reads and enables pagination through a set of `Customer`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Customer`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CustomersOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "CustomerCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CustomersConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allCustomerLists",
            description:
              "Reads and enables pagination through a set of `CustomerList`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `CustomerList`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CustomerListsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[NATURAL]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "CustomerListCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CustomerListsConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allFilms",
            description:
              "Reads and enables pagination through a set of `Film`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Film`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "FilmCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmsConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allFilmActors",
            description:
              "Reads and enables pagination through a set of `FilmActor`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `FilmActor`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmActorsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "FilmActorCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmActorsConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allFilmCategories",
            description:
              "Reads and enables pagination through a set of `FilmCategory`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `FilmCategory`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmCategoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "FilmCategoryCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmCategoriesConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allFilmLists",
            description:
              "Reads and enables pagination through a set of `FilmList`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `FilmList`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmListsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[NATURAL]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "FilmListCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmListsConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allInventories",
            description:
              "Reads and enables pagination through a set of `Inventory`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Inventory`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "InventoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "InventoryCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "InventoriesConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allLanguages",
            description:
              "Reads and enables pagination through a set of `Language`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Language`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "LanguagesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "LanguageCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "LanguagesConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allNicerButSlowerFilmLists",
            description:
              "Reads and enables pagination through a set of `NicerButSlowerFilmList`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description:
                  "The method to use when ordering `NicerButSlowerFilmList`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "NicerButSlowerFilmListsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[NATURAL]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "NicerButSlowerFilmListCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "NicerButSlowerFilmListsConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allPayments",
            description:
              "Reads and enables pagination through a set of `Payment`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Payment`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "PaymentsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "PaymentCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "PaymentsConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allRentals",
            description:
              "Reads and enables pagination through a set of `Rental`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Rental`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "RentalsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "RentalCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "RentalsConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allSalesByFilmCategories",
            description:
              "Reads and enables pagination through a set of `SalesByFilmCategory`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description:
                  "The method to use when ordering `SalesByFilmCategory`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "SalesByFilmCategoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[NATURAL]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "SalesByFilmCategoryCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "SalesByFilmCategoriesConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allSalesByStores",
            description:
              "Reads and enables pagination through a set of `SalesByStore`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `SalesByStore`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "SalesByStoresOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[NATURAL]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "SalesByStoreCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "SalesByStoresConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allStaff",
            description:
              "Reads and enables pagination through a set of `Staff`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Staff`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "StaffOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "StaffCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "StaffConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allStaffLists",
            description:
              "Reads and enables pagination through a set of `StaffList`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `StaffList`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "StaffListsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[NATURAL]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "StaffListCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "StaffListsConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "allStores",
            description:
              "Reads and enables pagination through a set of `Store`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Store`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "StoresOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "StoreCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "StoresConnection",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actorByActorId",
            description: null,
            args: [
              {
                name: "actorId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Actor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressByAddressId",
            description: null,
            args: [
              {
                name: "addressId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "categoryByCategoryId",
            description: null,
            args: [
              {
                name: "categoryId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Category",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "cityByCityId",
            description: null,
            args: [
              {
                name: "cityId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "City",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "countryByCountryId",
            description: null,
            args: [
              {
                name: "countryId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Country",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerByCustomerId",
            description: null,
            args: [
              {
                name: "customerId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Customer",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmByFilmId",
            description: null,
            args: [
              {
                name: "filmId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmActorByActorIdAndFilmId",
            description: null,
            args: [
              {
                name: "actorId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
              {
                name: "filmId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmActor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmCategoryByFilmIdAndCategoryId",
            description: null,
            args: [
              {
                name: "filmId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
              {
                name: "categoryId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmCategory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventoryByInventoryId",
            description: null,
            args: [
              {
                name: "inventoryId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Inventory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "languageByLanguageId",
            description: null,
            args: [
              {
                name: "languageId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Language",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "paymentByPaymentId",
            description: null,
            args: [
              {
                name: "paymentId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Payment",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalByRentalId",
            description: null,
            args: [
              {
                name: "rentalId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Rental",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffByStaffId",
            description: null,
            args: [
              {
                name: "staffId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "storeByStoreId",
            description: null,
            args: [
              {
                name: "storeId",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Int",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Store",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "_groupConcat",
            description: null,
            args: [
              {
                name: "arg0",
                description: null,
                type: {
                  kind: "SCALAR",
                  name: "String",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "arg1",
                description: null,
                type: {
                  kind: "SCALAR",
                  name: "String",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastDay",
            description: null,
            args: [
              {
                name: "arg0",
                description: null,
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "Datetime",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "SCALAR",
              name: "Date",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actor",
            description:
              "Reads a single `Actor` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `Actor`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Actor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "address",
            description:
              "Reads a single `Address` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `Address`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "category",
            description:
              "Reads a single `Category` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `Category`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Category",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "city",
            description:
              "Reads a single `City` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `City`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "City",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "country",
            description:
              "Reads a single `Country` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `Country`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Country",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customer",
            description:
              "Reads a single `Customer` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `Customer`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Customer",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "film",
            description:
              "Reads a single `Film` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `Film`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmActor",
            description:
              "Reads a single `FilmActor` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `FilmActor`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmActor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmCategory",
            description:
              "Reads a single `FilmCategory` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `FilmCategory`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmCategory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventory",
            description:
              "Reads a single `Inventory` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `Inventory`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Inventory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "language",
            description:
              "Reads a single `Language` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `Language`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Language",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "payment",
            description:
              "Reads a single `Payment` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `Payment`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Payment",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rental",
            description:
              "Reads a single `Rental` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `Rental`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Rental",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staff",
            description:
              "Reads a single `Staff` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `Staff`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "store",
            description:
              "Reads a single `Store` using its globally unique `ID`.",
            args: [
              {
                name: "nodeId",
                description:
                  "The globally unique `ID` to be used in selecting a single `Store`.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "SCALAR",
                    name: "ID",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "Store",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INTERFACE",
        name: "Node",
        description: "An object with a globally unique `ID`.",
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: [
          {
            kind: "OBJECT",
            name: "Query",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "Actor",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "FilmActor",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "Film",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "Language",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "FilmCategory",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "Category",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "Inventory",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "Rental",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "Customer",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "Address",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "City",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "Country",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "Staff",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "Payment",
            ofType: null,
          },
          {
            kind: "OBJECT",
            name: "Store",
            ofType: null,
          },
        ],
      },
      {
        kind: "SCALAR",
        name: "ID",
        description:
          'The `ID` scalar type represents a unique identifier, often used to refetch an object or as key for a cache. The ID type appears in a JSON response as a String; however, it is not intended to be human-readable. When expected as an input type, any string (such as `"4"`) or integer (such as `4`) input value will be accepted as an ID.',
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "ActorsConnection",
        description: "A connection to a list of `Actor` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `Actor` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "Actor",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `Actor` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "ActorsEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `Actor` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "Actor",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actorId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "firstName",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastName",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastUpdate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmActorsByActorId",
            description:
              "Reads and enables pagination through a set of `FilmActor`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `FilmActor`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmActorsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "FilmActorCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "FilmActorsConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "SCALAR",
        name: "Int",
        description:
          "The `Int` scalar type represents non-fractional signed whole numeric values. Int can represent values between -(2^31) and 2^31 - 1.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "SCALAR",
        name: "String",
        description:
          "The `String` scalar type represents textual data, represented as UTF-8 character sequences. The String type is most often used by GraphQL to represent free-form human-readable text.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "SCALAR",
        name: "Datetime",
        description:
          "A point in time as described by the [ISO\n8601](https://en.wikipedia.org/wiki/ISO_8601) standard. May or may not include a timezone.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "FilmActorsConnection",
        description: "A connection to a list of `FilmActor` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `FilmActor` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "FilmActor",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `FilmActor` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "FilmActorsEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `FilmActor` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "FilmActor",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actorId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastUpdate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actorByActorId",
            description:
              "Reads a single `Actor` that is related to this `FilmActor`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Actor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmByFilmId",
            description:
              "Reads a single `Film` that is related to this `FilmActor`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "Film",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "title",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "description",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "releaseYear",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Year",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "languageId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalDuration",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalRate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "BigFloat",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "length",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "replacementCost",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "BigFloat",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rating",
            description: null,
            args: [],
            type: {
              kind: "ENUM",
              name: "MpaaRating",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastUpdate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "specialFeatures",
            description: null,
            args: [],
            type: {
              kind: "LIST",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "fulltext",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "languageByLanguageId",
            description:
              "Reads a single `Language` that is related to this `Film`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Language",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmActorsByFilmId",
            description:
              "Reads and enables pagination through a set of `FilmActor`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `FilmActor`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmActorsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "FilmActorCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "FilmActorsConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmCategoriesByFilmId",
            description:
              "Reads and enables pagination through a set of `FilmCategory`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `FilmCategory`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmCategoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "FilmCategoryCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "FilmCategoriesConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventoriesByFilmId",
            description:
              "Reads and enables pagination through a set of `Inventory`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Inventory`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "InventoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "InventoryCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "InventoriesConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "SCALAR",
        name: "Year",
        description: null,
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "SCALAR",
        name: "BigFloat",
        description:
          "A floating point number that requires more precision than IEEE 754 binary 64",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "MpaaRating",
        description: null,
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "G",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PG",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PG_13",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "R",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "NC_17",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "Language",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "languageId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "name",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastUpdate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmsByLanguageId",
            description:
              "Reads and enables pagination through a set of `Film`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Film`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "FilmCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "FilmsConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "FilmsConnection",
        description: "A connection to a list of `Film` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `Film` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "Film",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `Film` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "FilmsEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `Film` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "FilmsEdge",
        description: "A `Film` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `Film` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "SCALAR",
        name: "Cursor",
        description:
          "A location in a connection that can be used for resuming pagination.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "PageInfo",
        description: "Information about pagination in a connection.",
        fields: [
          {
            name: "hasNextPage",
            description: "When paginating forwards, are there more items?",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Boolean",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "hasPreviousPage",
            description: "When paginating backwards, are there more items?",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Boolean",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "startCursor",
            description: "When paginating backwards, the cursor to continue.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "endCursor",
            description: "When paginating forwards, the cursor to continue.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "SCALAR",
        name: "Boolean",
        description: "The `Boolean` scalar type represents `true` or `false`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "FilmsOrderBy",
        description: "Methods to use when ordering `Film`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FILM_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FILM_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "TITLE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "TITLE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "DESCRIPTION_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "DESCRIPTION_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RELEASE_YEAR_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RELEASE_YEAR_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LANGUAGE_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LANGUAGE_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RENTAL_DURATION_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RENTAL_DURATION_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RENTAL_RATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RENTAL_RATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LENGTH_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LENGTH_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "REPLACEMENT_COST_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "REPLACEMENT_COST_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RATING_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RATING_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "SPECIAL_FEATURES_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "SPECIAL_FEATURES_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FULLTEXT_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FULLTEXT_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "FilmCondition",
        description:
          "A condition to be used against `Film` object types. All fields are tested for equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "filmId",
            description:
              "Checks for equality with the object’s `filmId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "title",
            description: "Checks for equality with the object’s `title` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "description",
            description:
              "Checks for equality with the object’s `description` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "releaseYear",
            description:
              "Checks for equality with the object’s `releaseYear` field.",
            type: {
              kind: "SCALAR",
              name: "Year",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "languageId",
            description:
              "Checks for equality with the object’s `languageId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rentalDuration",
            description:
              "Checks for equality with the object’s `rentalDuration` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rentalRate",
            description:
              "Checks for equality with the object’s `rentalRate` field.",
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "length",
            description:
              "Checks for equality with the object’s `length` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "replacementCost",
            description:
              "Checks for equality with the object’s `replacementCost` field.",
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rating",
            description:
              "Checks for equality with the object’s `rating` field.",
            type: {
              kind: "ENUM",
              name: "MpaaRating",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description:
              "Checks for equality with the object’s `lastUpdate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "specialFeatures",
            description:
              "Checks for equality with the object’s `specialFeatures` field.",
            type: {
              kind: "LIST",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "fulltext",
            description:
              "Checks for equality with the object’s `fulltext` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "FilmActorsOrderBy",
        description: "Methods to use when ordering `FilmActor`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTOR_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTOR_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FILM_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FILM_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "FilmActorCondition",
        description:
          "A condition to be used against `FilmActor` object types. All fields are tested\nfor equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "actorId",
            description:
              "Checks for equality with the object’s `actorId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "filmId",
            description:
              "Checks for equality with the object’s `filmId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description:
              "Checks for equality with the object’s `lastUpdate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "FilmCategoriesConnection",
        description: "A connection to a list of `FilmCategory` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `FilmCategory` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "FilmCategory",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `FilmCategory` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "FilmCategoriesEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `FilmCategory` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "FilmCategory",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "categoryId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastUpdate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmByFilmId",
            description:
              "Reads a single `Film` that is related to this `FilmCategory`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "categoryByCategoryId",
            description:
              "Reads a single `Category` that is related to this `FilmCategory`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Category",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "Category",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "categoryId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "name",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastUpdate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmCategoriesByCategoryId",
            description:
              "Reads and enables pagination through a set of `FilmCategory`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `FilmCategory`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmCategoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "FilmCategoryCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "FilmCategoriesConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "FilmCategoriesOrderBy",
        description: "Methods to use when ordering `FilmCategory`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FILM_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FILM_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CATEGORY_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CATEGORY_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "FilmCategoryCondition",
        description:
          "A condition to be used against `FilmCategory` object types. All fields are\ntested for equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "filmId",
            description:
              "Checks for equality with the object’s `filmId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "categoryId",
            description:
              "Checks for equality with the object’s `categoryId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description:
              "Checks for equality with the object’s `lastUpdate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "FilmCategoriesEdge",
        description: "A `FilmCategory` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `FilmCategory` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "FilmCategory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "InventoriesConnection",
        description: "A connection to a list of `Inventory` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `Inventory` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "Inventory",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `Inventory` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "InventoriesEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `Inventory` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "Inventory",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventoryId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "storeId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastUpdate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmByFilmId",
            description:
              "Reads a single `Film` that is related to this `Inventory`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalsByInventoryId",
            description:
              "Reads and enables pagination through a set of `Rental`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Rental`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "RentalsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "RentalCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "RentalsConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "RentalsConnection",
        description: "A connection to a list of `Rental` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `Rental` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "Rental",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `Rental` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "RentalsEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `Rental` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "Rental",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalDate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventoryId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "returnDate",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastUpdate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventoryByInventoryId",
            description:
              "Reads a single `Inventory` that is related to this `Rental`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Inventory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerByCustomerId",
            description:
              "Reads a single `Customer` that is related to this `Rental`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Customer",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffByStaffId",
            description:
              "Reads a single `Staff` that is related to this `Rental`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "paymentsByRentalId",
            description:
              "Reads and enables pagination through a set of `Payment`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Payment`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "PaymentsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "PaymentCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PaymentsConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "Customer",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "storeId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "firstName",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastName",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "email",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "activebool",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Boolean",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createDate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Date",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastUpdate",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "active",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressByAddressId",
            description:
              "Reads a single `Address` that is related to this `Customer`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "paymentsByCustomerId",
            description:
              "Reads and enables pagination through a set of `Payment`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Payment`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "PaymentsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "PaymentCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PaymentsConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalsByCustomerId",
            description:
              "Reads and enables pagination through a set of `Rental`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Rental`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "RentalsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "RentalCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "RentalsConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "SCALAR",
        name: "Date",
        description: "The day, does not include a time.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "Address",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "address",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "address2",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "district",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "cityId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "postalCode",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "phone",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastUpdate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "cityByCityId",
            description:
              "Reads a single `City` that is related to this `Address`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "City",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customersByAddressId",
            description:
              "Reads and enables pagination through a set of `Customer`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Customer`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CustomersOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "CustomerCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "CustomersConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffByAddressId",
            description:
              "Reads and enables pagination through a set of `Staff`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Staff`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "StaffOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "StaffCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "StaffConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "storesByAddressId",
            description:
              "Reads and enables pagination through a set of `Store`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Store`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "StoresOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "StoreCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "StoresConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "City",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "cityId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "city",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "countryId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastUpdate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "countryByCountryId",
            description:
              "Reads a single `Country` that is related to this `City`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Country",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressesByCityId",
            description:
              "Reads and enables pagination through a set of `Address`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Address`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "AddressesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "AddressCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "AddressesConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "Country",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "countryId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "country",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastUpdate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "citiesByCountryId",
            description:
              "Reads and enables pagination through a set of `City`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `City`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CitiesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "CityCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "CitiesConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CitiesConnection",
        description: "A connection to a list of `City` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `City` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "City",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `City` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "CitiesEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `City` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CitiesEdge",
        description: "A `City` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `City` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "City",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "CitiesOrderBy",
        description: "Methods to use when ordering `City`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CITY_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CITY_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CITY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CITY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "COUNTRY_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "COUNTRY_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CityCondition",
        description:
          "A condition to be used against `City` object types. All fields are tested for equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "cityId",
            description:
              "Checks for equality with the object’s `cityId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "city",
            description: "Checks for equality with the object’s `city` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "countryId",
            description:
              "Checks for equality with the object’s `countryId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description:
              "Checks for equality with the object’s `lastUpdate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "AddressesConnection",
        description: "A connection to a list of `Address` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `Address` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "Address",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `Address` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "AddressesEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `Address` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "AddressesEdge",
        description: "A `Address` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `Address` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "AddressesOrderBy",
        description: "Methods to use when ordering `Address`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS2_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS2_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "DISTRICT_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "DISTRICT_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CITY_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CITY_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "POSTAL_CODE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "POSTAL_CODE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PHONE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PHONE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "AddressCondition",
        description:
          "A condition to be used against `Address` object types. All fields are tested for equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "addressId",
            description:
              "Checks for equality with the object’s `addressId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "address",
            description:
              "Checks for equality with the object’s `address` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "address2",
            description:
              "Checks for equality with the object’s `address2` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "district",
            description:
              "Checks for equality with the object’s `district` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "cityId",
            description:
              "Checks for equality with the object’s `cityId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "postalCode",
            description:
              "Checks for equality with the object’s `postalCode` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "phone",
            description: "Checks for equality with the object’s `phone` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description:
              "Checks for equality with the object’s `lastUpdate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CustomersConnection",
        description: "A connection to a list of `Customer` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `Customer` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "Customer",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `Customer` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "CustomersEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `Customer` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CustomersEdge",
        description: "A `Customer` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `Customer` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Customer",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "CustomersOrderBy",
        description: "Methods to use when ordering `Customer`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CUSTOMER_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CUSTOMER_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STORE_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STORE_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FIRST_NAME_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FIRST_NAME_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_NAME_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_NAME_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "EMAIL_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "EMAIL_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTIVEBOOL_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTIVEBOOL_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CREATE_DATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CREATE_DATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTIVE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTIVE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CustomerCondition",
        description:
          "A condition to be used against `Customer` object types. All fields are tested\nfor equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "customerId",
            description:
              "Checks for equality with the object’s `customerId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "storeId",
            description:
              "Checks for equality with the object’s `storeId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "firstName",
            description:
              "Checks for equality with the object’s `firstName` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastName",
            description:
              "Checks for equality with the object’s `lastName` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "email",
            description: "Checks for equality with the object’s `email` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "addressId",
            description:
              "Checks for equality with the object’s `addressId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "activebool",
            description:
              "Checks for equality with the object’s `activebool` field.",
            type: {
              kind: "SCALAR",
              name: "Boolean",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "createDate",
            description:
              "Checks for equality with the object’s `createDate` field.",
            type: {
              kind: "SCALAR",
              name: "Date",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description:
              "Checks for equality with the object’s `lastUpdate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "active",
            description:
              "Checks for equality with the object’s `active` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "StaffConnection",
        description: "A connection to a list of `Staff` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `Staff` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "Staff",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `Staff` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "StaffEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `Staff` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "Staff",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "firstName",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastName",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "email",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "storeId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "active",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Boolean",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "username",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "password",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastUpdate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "picture",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressByAddressId",
            description:
              "Reads a single `Address` that is related to this `Staff`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "paymentsByStaffId",
            description:
              "Reads and enables pagination through a set of `Payment`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Payment`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "PaymentsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "PaymentCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PaymentsConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalsByStaffId",
            description:
              "Reads and enables pagination through a set of `Rental`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Rental`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "RentalsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "RentalCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "RentalsConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "storesByManagerStaffId",
            description:
              "Reads and enables pagination through a set of `Store`.",
            args: [
              {
                name: "first",
                description: "Only read the first `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "last",
                description: "Only read the last `n` values of the set.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "offset",
                description:
                  "Skip the first `n` values from our `after` cursor, an alternative to cursor\nbased pagination. May not be used with `last`.",
                type: {
                  kind: "SCALAR",
                  name: "Int",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "before",
                description:
                  "Read all values in the set before (above) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "after",
                description:
                  "Read all values in the set after (below) this cursor.",
                type: {
                  kind: "SCALAR",
                  name: "Cursor",
                  ofType: null,
                },
                defaultValue: null,
              },
              {
                name: "orderBy",
                description: "The method to use when ordering `Store`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "StoresOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
              {
                name: "condition",
                description:
                  "A condition to be used in determining which values should be returned by the collection.",
                type: {
                  kind: "INPUT_OBJECT",
                  name: "StoreCondition",
                  ofType: null,
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "StoresConnection",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "PaymentsConnection",
        description: "A connection to a list of `Payment` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `Payment` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "Payment",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `Payment` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "PaymentsEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `Payment` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "Payment",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "paymentId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "amount",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "BigFloat",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "paymentDate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerByCustomerId",
            description:
              "Reads a single `Customer` that is related to this `Payment`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Customer",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffByStaffId",
            description:
              "Reads a single `Staff` that is related to this `Payment`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalByRentalId",
            description:
              "Reads a single `Rental` that is related to this `Payment`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Rental",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "PaymentsEdge",
        description: "A `Payment` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `Payment` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Payment",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "PaymentsOrderBy",
        description: "Methods to use when ordering `Payment`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PAYMENT_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PAYMENT_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CUSTOMER_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CUSTOMER_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STAFF_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STAFF_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RENTAL_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RENTAL_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "AMOUNT_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "AMOUNT_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PAYMENT_DATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PAYMENT_DATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "PaymentCondition",
        description:
          "A condition to be used against `Payment` object types. All fields are tested for equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "paymentId",
            description:
              "Checks for equality with the object’s `paymentId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "customerId",
            description:
              "Checks for equality with the object’s `customerId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "staffId",
            description:
              "Checks for equality with the object’s `staffId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rentalId",
            description:
              "Checks for equality with the object’s `rentalId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "amount",
            description:
              "Checks for equality with the object’s `amount` field.",
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "paymentDate",
            description:
              "Checks for equality with the object’s `paymentDate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "RentalsOrderBy",
        description: "Methods to use when ordering `Rental`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RENTAL_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RENTAL_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RENTAL_DATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RENTAL_DATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "INVENTORY_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "INVENTORY_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CUSTOMER_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CUSTOMER_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RETURN_DATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RETURN_DATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STAFF_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STAFF_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "RentalCondition",
        description:
          "A condition to be used against `Rental` object types. All fields are tested for equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "rentalId",
            description:
              "Checks for equality with the object’s `rentalId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rentalDate",
            description:
              "Checks for equality with the object’s `rentalDate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "inventoryId",
            description:
              "Checks for equality with the object’s `inventoryId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "customerId",
            description:
              "Checks for equality with the object’s `customerId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "returnDate",
            description:
              "Checks for equality with the object’s `returnDate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "staffId",
            description:
              "Checks for equality with the object’s `staffId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description:
              "Checks for equality with the object’s `lastUpdate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "StoresConnection",
        description: "A connection to a list of `Store` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `Store` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "Store",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `Store` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "StoresEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `Store` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "Store",
        description: null,
        fields: [
          {
            name: "nodeId",
            description:
              "A globally unique identifier. Can be used in various places throughout the system to identify this single value.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "storeId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "managerStaffId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressId",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastUpdate",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffByManagerStaffId",
            description:
              "Reads a single `Staff` that is related to this `Store`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressByAddressId",
            description:
              "Reads a single `Address` that is related to this `Store`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [
          {
            kind: "INTERFACE",
            name: "Node",
            ofType: null,
          },
        ],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "StoresEdge",
        description: "A `Store` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `Store` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Store",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "StoresOrderBy",
        description: "Methods to use when ordering `Store`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STORE_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STORE_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "MANAGER_STAFF_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "MANAGER_STAFF_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "StoreCondition",
        description:
          "A condition to be used against `Store` object types. All fields are tested for equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "storeId",
            description:
              "Checks for equality with the object’s `storeId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "managerStaffId",
            description:
              "Checks for equality with the object’s `managerStaffId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "addressId",
            description:
              "Checks for equality with the object’s `addressId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description:
              "Checks for equality with the object’s `lastUpdate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "StaffEdge",
        description: "A `Staff` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `Staff` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "StaffOrderBy",
        description: "Methods to use when ordering `Staff`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STAFF_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STAFF_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FIRST_NAME_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FIRST_NAME_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_NAME_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_NAME_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "EMAIL_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "EMAIL_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STORE_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STORE_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTIVE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTIVE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "USERNAME_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "USERNAME_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PASSWORD_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PASSWORD_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PICTURE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PICTURE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "StaffCondition",
        description:
          "A condition to be used against `Staff` object types. All fields are tested for equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "staffId",
            description:
              "Checks for equality with the object’s `staffId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "firstName",
            description:
              "Checks for equality with the object’s `firstName` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastName",
            description:
              "Checks for equality with the object’s `lastName` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "addressId",
            description:
              "Checks for equality with the object’s `addressId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "email",
            description: "Checks for equality with the object’s `email` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "storeId",
            description:
              "Checks for equality with the object’s `storeId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "active",
            description:
              "Checks for equality with the object’s `active` field.",
            type: {
              kind: "SCALAR",
              name: "Boolean",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "username",
            description:
              "Checks for equality with the object’s `username` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "password",
            description:
              "Checks for equality with the object’s `password` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description:
              "Checks for equality with the object’s `lastUpdate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "picture",
            description:
              "Checks for equality with the object’s `picture` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "RentalsEdge",
        description: "A `Rental` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `Rental` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Rental",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "InventoriesEdge",
        description: "A `Inventory` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `Inventory` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Inventory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "InventoriesOrderBy",
        description: "Methods to use when ordering `Inventory`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "INVENTORY_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "INVENTORY_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FILM_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FILM_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STORE_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STORE_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "InventoryCondition",
        description:
          "A condition to be used against `Inventory` object types. All fields are tested\nfor equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "inventoryId",
            description:
              "Checks for equality with the object’s `inventoryId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "filmId",
            description:
              "Checks for equality with the object’s `filmId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "storeId",
            description:
              "Checks for equality with the object’s `storeId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description:
              "Checks for equality with the object’s `lastUpdate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "FilmActorsEdge",
        description: "A `FilmActor` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `FilmActor` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "FilmActor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "ActorsEdge",
        description: "A `Actor` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `Actor` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Actor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "ActorsOrderBy",
        description: "Methods to use when ordering `Actor`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTOR_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTOR_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FIRST_NAME_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FIRST_NAME_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_NAME_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_NAME_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "ActorCondition",
        description:
          "A condition to be used against `Actor` object types. All fields are tested for equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "actorId",
            description:
              "Checks for equality with the object’s `actorId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "firstName",
            description:
              "Checks for equality with the object’s `firstName` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastName",
            description:
              "Checks for equality with the object’s `lastName` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description:
              "Checks for equality with the object’s `lastUpdate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "ActorInfosConnection",
        description: "A connection to a list of `ActorInfo` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `ActorInfo` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "ActorInfo",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `ActorInfo` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "ActorInfosEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `ActorInfo` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "ActorInfo",
        description: null,
        fields: [
          {
            name: "actorId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "firstName",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "lastName",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmInfo",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "ActorInfosEdge",
        description: "A `ActorInfo` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `ActorInfo` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "ActorInfo",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "ActorInfosOrderBy",
        description: "Methods to use when ordering `ActorInfo`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTOR_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTOR_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FIRST_NAME_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FIRST_NAME_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_NAME_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_NAME_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FILM_INFO_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FILM_INFO_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "ActorInfoCondition",
        description:
          "A condition to be used against `ActorInfo` object types. All fields are tested\nfor equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "actorId",
            description:
              "Checks for equality with the object’s `actorId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "firstName",
            description:
              "Checks for equality with the object’s `firstName` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastName",
            description:
              "Checks for equality with the object’s `lastName` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "filmInfo",
            description:
              "Checks for equality with the object’s `filmInfo` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CategoriesConnection",
        description: "A connection to a list of `Category` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `Category` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "Category",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `Category` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "CategoriesEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `Category` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CategoriesEdge",
        description: "A `Category` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `Category` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Category",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "CategoriesOrderBy",
        description: "Methods to use when ordering `Category`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CATEGORY_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CATEGORY_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "NAME_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "NAME_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CategoryCondition",
        description:
          "A condition to be used against `Category` object types. All fields are tested\nfor equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "categoryId",
            description:
              "Checks for equality with the object’s `categoryId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "name",
            description: "Checks for equality with the object’s `name` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description:
              "Checks for equality with the object’s `lastUpdate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CountriesConnection",
        description: "A connection to a list of `Country` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `Country` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "Country",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `Country` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "CountriesEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `Country` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CountriesEdge",
        description: "A `Country` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `Country` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Country",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "CountriesOrderBy",
        description: "Methods to use when ordering `Country`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "COUNTRY_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "COUNTRY_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "COUNTRY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "COUNTRY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CountryCondition",
        description:
          "A condition to be used against `Country` object types. All fields are tested for equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "countryId",
            description:
              "Checks for equality with the object’s `countryId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "country",
            description:
              "Checks for equality with the object’s `country` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description:
              "Checks for equality with the object’s `lastUpdate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CustomerListsConnection",
        description: "A connection to a list of `CustomerList` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `CustomerList` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "CustomerList",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `CustomerList` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "CustomerListsEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `CustomerList` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CustomerList",
        description: null,
        fields: [
          {
            name: "id",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "name",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "address",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "zipCode",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "phone",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "city",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "country",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "notes",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "sid",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CustomerListsEdge",
        description: "A `CustomerList` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `CustomerList` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "CustomerList",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "CustomerListsOrderBy",
        description: "Methods to use when ordering `CustomerList`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "NAME_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "NAME_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ZIP_CODE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ZIP_CODE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PHONE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PHONE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CITY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CITY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "COUNTRY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "COUNTRY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "NOTES_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "NOTES_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "SID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "SID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CustomerListCondition",
        description:
          "A condition to be used against `CustomerList` object types. All fields are\ntested for equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "id",
            description: "Checks for equality with the object’s `id` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "name",
            description: "Checks for equality with the object’s `name` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "address",
            description:
              "Checks for equality with the object’s `address` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "zipCode",
            description:
              "Checks for equality with the object’s `zipCode` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "phone",
            description: "Checks for equality with the object’s `phone` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "city",
            description: "Checks for equality with the object’s `city` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "country",
            description:
              "Checks for equality with the object’s `country` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "notes",
            description: "Checks for equality with the object’s `notes` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "sid",
            description: "Checks for equality with the object’s `sid` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "FilmListsConnection",
        description: "A connection to a list of `FilmList` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `FilmList` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "FilmList",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `FilmList` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "FilmListsEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `FilmList` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "FilmList",
        description: null,
        fields: [
          {
            name: "fid",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "title",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "description",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "category",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "price",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "length",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rating",
            description: null,
            args: [],
            type: {
              kind: "ENUM",
              name: "MpaaRating",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actors",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "FilmListsEdge",
        description: "A `FilmList` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `FilmList` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "FilmList",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "FilmListsOrderBy",
        description: "Methods to use when ordering `FilmList`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "TITLE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "TITLE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "DESCRIPTION_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "DESCRIPTION_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CATEGORY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CATEGORY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRICE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRICE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LENGTH_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LENGTH_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RATING_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RATING_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTORS_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTORS_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "FilmListCondition",
        description:
          "A condition to be used against `FilmList` object types. All fields are tested\nfor equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "fid",
            description: "Checks for equality with the object’s `fid` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "title",
            description: "Checks for equality with the object’s `title` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "description",
            description:
              "Checks for equality with the object’s `description` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "category",
            description:
              "Checks for equality with the object’s `category` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "price",
            description: "Checks for equality with the object’s `price` field.",
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "length",
            description:
              "Checks for equality with the object’s `length` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rating",
            description:
              "Checks for equality with the object’s `rating` field.",
            type: {
              kind: "ENUM",
              name: "MpaaRating",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "actors",
            description:
              "Checks for equality with the object’s `actors` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "LanguagesConnection",
        description: "A connection to a list of `Language` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `Language` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "Language",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `Language` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "LanguagesEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `Language` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "LanguagesEdge",
        description: "A `Language` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `Language` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Language",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "LanguagesOrderBy",
        description: "Methods to use when ordering `Language`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LANGUAGE_ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LANGUAGE_ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "NAME_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "NAME_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LAST_UPDATE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRIMARY_KEY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "LanguageCondition",
        description:
          "A condition to be used against `Language` object types. All fields are tested\nfor equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "languageId",
            description:
              "Checks for equality with the object’s `languageId` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "name",
            description: "Checks for equality with the object’s `name` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description:
              "Checks for equality with the object’s `lastUpdate` field.",
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "NicerButSlowerFilmListsConnection",
        description:
          "A connection to a list of `NicerButSlowerFilmList` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `NicerButSlowerFilmList` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "NicerButSlowerFilmList",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `NicerButSlowerFilmList` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "NicerButSlowerFilmListsEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `NicerButSlowerFilmList` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "NicerButSlowerFilmList",
        description: null,
        fields: [
          {
            name: "fid",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "title",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "description",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "category",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "price",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "length",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rating",
            description: null,
            args: [],
            type: {
              kind: "ENUM",
              name: "MpaaRating",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actors",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "NicerButSlowerFilmListsEdge",
        description: "A `NicerButSlowerFilmList` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `NicerButSlowerFilmList` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "NicerButSlowerFilmList",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "NicerButSlowerFilmListsOrderBy",
        description: "Methods to use when ordering `NicerButSlowerFilmList`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "TITLE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "TITLE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "DESCRIPTION_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "DESCRIPTION_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CATEGORY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CATEGORY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRICE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PRICE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LENGTH_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LENGTH_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RATING_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "RATING_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTORS_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ACTORS_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "NicerButSlowerFilmListCondition",
        description:
          "A condition to be used against `NicerButSlowerFilmList` object types. All fields\nare tested for equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "fid",
            description: "Checks for equality with the object’s `fid` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "title",
            description: "Checks for equality with the object’s `title` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "description",
            description:
              "Checks for equality with the object’s `description` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "category",
            description:
              "Checks for equality with the object’s `category` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "price",
            description: "Checks for equality with the object’s `price` field.",
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "length",
            description:
              "Checks for equality with the object’s `length` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rating",
            description:
              "Checks for equality with the object’s `rating` field.",
            type: {
              kind: "ENUM",
              name: "MpaaRating",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "actors",
            description:
              "Checks for equality with the object’s `actors` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "SalesByFilmCategoriesConnection",
        description: "A connection to a list of `SalesByFilmCategory` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `SalesByFilmCategory` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "SalesByFilmCategory",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `SalesByFilmCategory` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "SalesByFilmCategoriesEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `SalesByFilmCategory` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "SalesByFilmCategory",
        description: null,
        fields: [
          {
            name: "category",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalSales",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "SalesByFilmCategoriesEdge",
        description: "A `SalesByFilmCategory` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `SalesByFilmCategory` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "SalesByFilmCategory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "SalesByFilmCategoriesOrderBy",
        description: "Methods to use when ordering `SalesByFilmCategory`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CATEGORY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CATEGORY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "TOTAL_SALES_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "TOTAL_SALES_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "SalesByFilmCategoryCondition",
        description:
          "A condition to be used against `SalesByFilmCategory` object types. All fields\nare tested for equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "category",
            description:
              "Checks for equality with the object’s `category` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "totalSales",
            description:
              "Checks for equality with the object’s `totalSales` field.",
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "SalesByStoresConnection",
        description: "A connection to a list of `SalesByStore` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `SalesByStore` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "SalesByStore",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `SalesByStore` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "SalesByStoresEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `SalesByStore` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "SalesByStore",
        description: null,
        fields: [
          {
            name: "store",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "manager",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalSales",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "SalesByStoresEdge",
        description: "A `SalesByStore` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `SalesByStore` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "SalesByStore",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "SalesByStoresOrderBy",
        description: "Methods to use when ordering `SalesByStore`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STORE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "STORE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "MANAGER_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "MANAGER_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "TOTAL_SALES_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "TOTAL_SALES_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "SalesByStoreCondition",
        description:
          "A condition to be used against `SalesByStore` object types. All fields are\ntested for equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "store",
            description: "Checks for equality with the object’s `store` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "manager",
            description:
              "Checks for equality with the object’s `manager` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "totalSales",
            description:
              "Checks for equality with the object’s `totalSales` field.",
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "StaffListsConnection",
        description: "A connection to a list of `StaffList` values.",
        fields: [
          {
            name: "nodes",
            description: "A list of `StaffList` objects.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "StaffList",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "edges",
            description:
              "A list of edges which contains the `StaffList` and cursor to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "StaffListsEdge",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pageInfo",
            description: "Information to aid in pagination.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "PageInfo",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "totalCount",
            description:
              "The count of *all* `StaffList` you could get from the connection.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "StaffList",
        description: null,
        fields: [
          {
            name: "id",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "name",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "address",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "zipCode",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "phone",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "city",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "country",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "sid",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "StaffListsEdge",
        description: "A `StaffList` edge in the connection.",
        fields: [
          {
            name: "cursor",
            description: "A cursor for use in pagination.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "Cursor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "node",
            description: "The `StaffList` at the end of the edge.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "StaffList",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "StaffListsOrderBy",
        description: "Methods to use when ordering `StaffList`.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "NATURAL",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "NAME_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "NAME_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ADDRESS_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ZIP_CODE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ZIP_CODE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PHONE_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "PHONE_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CITY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "CITY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "COUNTRY_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "COUNTRY_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "SID_ASC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "SID_DESC",
            description: null,
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "StaffListCondition",
        description:
          "A condition to be used against `StaffList` object types. All fields are tested\nfor equality and combined with a logical ‘and.’",
        fields: null,
        inputFields: [
          {
            name: "id",
            description: "Checks for equality with the object’s `id` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "name",
            description: "Checks for equality with the object’s `name` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "address",
            description:
              "Checks for equality with the object’s `address` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "zipCode",
            description:
              "Checks for equality with the object’s `zipCode` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "phone",
            description: "Checks for equality with the object’s `phone` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "city",
            description: "Checks for equality with the object’s `city` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "country",
            description:
              "Checks for equality with the object’s `country` field.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "sid",
            description: "Checks for equality with the object’s `sid` field.",
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "Mutation",
        description:
          "The root mutation type which contains root level fields which mutate data.",
        fields: [
          {
            name: "createActor",
            description: "Creates a single `Actor`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreateActorInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreateActorPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createAddress",
            description: "Creates a single `Address`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreateAddressInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreateAddressPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createCategory",
            description: "Creates a single `Category`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreateCategoryInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreateCategoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createCity",
            description: "Creates a single `City`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreateCityInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreateCityPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createCountry",
            description: "Creates a single `Country`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreateCountryInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreateCountryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createCustomer",
            description: "Creates a single `Customer`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreateCustomerInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreateCustomerPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createFilm",
            description: "Creates a single `Film`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreateFilmInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreateFilmPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createFilmActor",
            description: "Creates a single `FilmActor`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreateFilmActorInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreateFilmActorPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createFilmCategory",
            description: "Creates a single `FilmCategory`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreateFilmCategoryInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreateFilmCategoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createInventory",
            description: "Creates a single `Inventory`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreateInventoryInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreateInventoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createLanguage",
            description: "Creates a single `Language`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreateLanguageInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreateLanguagePayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createPayment",
            description: "Creates a single `Payment`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreatePaymentInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreatePaymentPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createRental",
            description: "Creates a single `Rental`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreateRentalInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreateRentalPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createStaff",
            description: "Creates a single `Staff`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreateStaffInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreateStaffPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "createStore",
            description: "Creates a single `Store`.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "CreateStoreInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CreateStorePayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateActor",
            description:
              "Updates a single `Actor` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateActorInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateActorPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateActorByActorId",
            description:
              "Updates a single `Actor` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateActorByActorIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateActorPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateAddress",
            description:
              "Updates a single `Address` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateAddressInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateAddressPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateAddressByAddressId",
            description:
              "Updates a single `Address` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateAddressByAddressIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateAddressPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateCategory",
            description:
              "Updates a single `Category` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateCategoryInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateCategoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateCategoryByCategoryId",
            description:
              "Updates a single `Category` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateCategoryByCategoryIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateCategoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateCity",
            description:
              "Updates a single `City` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateCityInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateCityPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateCityByCityId",
            description:
              "Updates a single `City` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateCityByCityIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateCityPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateCountry",
            description:
              "Updates a single `Country` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateCountryInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateCountryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateCountryByCountryId",
            description:
              "Updates a single `Country` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateCountryByCountryIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateCountryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateCustomer",
            description:
              "Updates a single `Customer` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateCustomerInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateCustomerPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateCustomerByCustomerId",
            description:
              "Updates a single `Customer` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateCustomerByCustomerIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateCustomerPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateFilm",
            description:
              "Updates a single `Film` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateFilmInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateFilmPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateFilmByFilmId",
            description:
              "Updates a single `Film` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateFilmByFilmIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateFilmPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateFilmActor",
            description:
              "Updates a single `FilmActor` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateFilmActorInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateFilmActorPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateFilmActorByActorIdAndFilmId",
            description:
              "Updates a single `FilmActor` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateFilmActorByActorIdAndFilmIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateFilmActorPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateFilmCategory",
            description:
              "Updates a single `FilmCategory` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateFilmCategoryInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateFilmCategoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateFilmCategoryByFilmIdAndCategoryId",
            description:
              "Updates a single `FilmCategory` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateFilmCategoryByFilmIdAndCategoryIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateFilmCategoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateInventory",
            description:
              "Updates a single `Inventory` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateInventoryInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateInventoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateInventoryByInventoryId",
            description:
              "Updates a single `Inventory` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateInventoryByInventoryIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateInventoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateLanguage",
            description:
              "Updates a single `Language` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateLanguageInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateLanguagePayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateLanguageByLanguageId",
            description:
              "Updates a single `Language` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateLanguageByLanguageIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateLanguagePayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updatePayment",
            description:
              "Updates a single `Payment` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdatePaymentInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdatePaymentPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updatePaymentByPaymentId",
            description:
              "Updates a single `Payment` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdatePaymentByPaymentIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdatePaymentPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateRental",
            description:
              "Updates a single `Rental` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateRentalInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateRentalPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateRentalByRentalId",
            description:
              "Updates a single `Rental` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateRentalByRentalIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateRentalPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateStaff",
            description:
              "Updates a single `Staff` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateStaffInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateStaffPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateStaffByStaffId",
            description:
              "Updates a single `Staff` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateStaffByStaffIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateStaffPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateStore",
            description:
              "Updates a single `Store` using its globally unique id and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateStoreInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateStorePayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "updateStoreByStoreId",
            description:
              "Updates a single `Store` using a unique key and a patch.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "UpdateStoreByStoreIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "UpdateStorePayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteActor",
            description:
              "Deletes a single `Actor` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteActorInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteActorPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteActorByActorId",
            description: "Deletes a single `Actor` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteActorByActorIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteActorPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteAddress",
            description:
              "Deletes a single `Address` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteAddressInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteAddressPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteAddressByAddressId",
            description: "Deletes a single `Address` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteAddressByAddressIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteAddressPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteCategory",
            description:
              "Deletes a single `Category` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteCategoryInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteCategoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteCategoryByCategoryId",
            description: "Deletes a single `Category` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteCategoryByCategoryIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteCategoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteCity",
            description:
              "Deletes a single `City` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteCityInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteCityPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteCityByCityId",
            description: "Deletes a single `City` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteCityByCityIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteCityPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteCountry",
            description:
              "Deletes a single `Country` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteCountryInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteCountryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteCountryByCountryId",
            description: "Deletes a single `Country` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteCountryByCountryIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteCountryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteCustomer",
            description:
              "Deletes a single `Customer` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteCustomerInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteCustomerPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteCustomerByCustomerId",
            description: "Deletes a single `Customer` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteCustomerByCustomerIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteCustomerPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteFilm",
            description:
              "Deletes a single `Film` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteFilmInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteFilmPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteFilmByFilmId",
            description: "Deletes a single `Film` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteFilmByFilmIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteFilmPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteFilmActor",
            description:
              "Deletes a single `FilmActor` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteFilmActorInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteFilmActorPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteFilmActorByActorIdAndFilmId",
            description: "Deletes a single `FilmActor` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteFilmActorByActorIdAndFilmIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteFilmActorPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteFilmCategory",
            description:
              "Deletes a single `FilmCategory` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteFilmCategoryInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteFilmCategoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteFilmCategoryByFilmIdAndCategoryId",
            description: "Deletes a single `FilmCategory` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteFilmCategoryByFilmIdAndCategoryIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteFilmCategoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteInventory",
            description:
              "Deletes a single `Inventory` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteInventoryInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteInventoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteInventoryByInventoryId",
            description: "Deletes a single `Inventory` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteInventoryByInventoryIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteInventoryPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteLanguage",
            description:
              "Deletes a single `Language` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteLanguageInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteLanguagePayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteLanguageByLanguageId",
            description: "Deletes a single `Language` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteLanguageByLanguageIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteLanguagePayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletePayment",
            description:
              "Deletes a single `Payment` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeletePaymentInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeletePaymentPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletePaymentByPaymentId",
            description: "Deletes a single `Payment` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeletePaymentByPaymentIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeletePaymentPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteRental",
            description:
              "Deletes a single `Rental` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteRentalInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteRentalPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteRentalByRentalId",
            description: "Deletes a single `Rental` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteRentalByRentalIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteRentalPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteStaff",
            description:
              "Deletes a single `Staff` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteStaffInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteStaffPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteStaffByStaffId",
            description: "Deletes a single `Staff` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteStaffByStaffIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteStaffPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteStore",
            description:
              "Deletes a single `Store` using its globally unique id.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteStoreInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteStorePayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deleteStoreByStoreId",
            description: "Deletes a single `Store` using a unique key.",
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "DeleteStoreByStoreIdInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "DeleteStorePayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmInStock",
            description: null,
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "FilmInStockInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmInStockPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmNotInStock",
            description: null,
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "FilmNotInStockInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmNotInStockPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "getCustomerBalance",
            description: null,
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "GetCustomerBalanceInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "GetCustomerBalancePayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventoryHeldByCustomer",
            description: null,
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "InventoryHeldByCustomerInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "InventoryHeldByCustomerPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventoryInStock",
            description: null,
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "InventoryInStockInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "InventoryInStockPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rewardsReport",
            description: null,
            args: [
              {
                name: "input",
                description:
                  "The exclusive input argument for this mutation. An object type, make sure to see documentation for this object’s fields.",
                type: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "INPUT_OBJECT",
                    name: "RewardsReportInput",
                    ofType: null,
                  },
                },
                defaultValue: null,
              },
            ],
            type: {
              kind: "OBJECT",
              name: "RewardsReportPayload",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreateActorPayload",
        description: "The output of our create `Actor` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actor",
            description: "The `Actor` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Actor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actorEdge",
            description: "An edge for our `Actor`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Actor`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "ActorsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "ActorsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreateActorInput",
        description: "All input for the create `Actor` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "actor",
            description: "The `Actor` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "ActorInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "ActorInput",
        description: "An input for mutations affecting `Actor`",
        fields: null,
        inputFields: [
          {
            name: "actorId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "firstName",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "lastName",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreateAddressPayload",
        description: "The output of our create `Address` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "address",
            description: "The `Address` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "cityByCityId",
            description:
              "Reads a single `City` that is related to this `Address`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "City",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressEdge",
            description: "An edge for our `Address`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Address`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "AddressesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "AddressesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreateAddressInput",
        description: "All input for the create `Address` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "address",
            description: "The `Address` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "AddressInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "AddressInput",
        description: "An input for mutations affecting `Address`",
        fields: null,
        inputFields: [
          {
            name: "addressId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "address",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "address2",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "district",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "cityId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "postalCode",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "phone",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreateCategoryPayload",
        description: "The output of our create `Category` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "category",
            description: "The `Category` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Category",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "categoryEdge",
            description: "An edge for our `Category`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Category`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CategoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CategoriesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreateCategoryInput",
        description: "All input for the create `Category` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "category",
            description: "The `Category` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "CategoryInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CategoryInput",
        description: "An input for mutations affecting `Category`",
        fields: null,
        inputFields: [
          {
            name: "categoryId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "name",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreateCityPayload",
        description: "The output of our create `City` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "city",
            description: "The `City` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "City",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "countryByCountryId",
            description:
              "Reads a single `Country` that is related to this `City`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Country",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "cityEdge",
            description: "An edge for our `City`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `City`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CitiesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CitiesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreateCityInput",
        description: "All input for the create `City` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "city",
            description: "The `City` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "CityInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CityInput",
        description: "An input for mutations affecting `City`",
        fields: null,
        inputFields: [
          {
            name: "cityId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "city",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "countryId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreateCountryPayload",
        description: "The output of our create `Country` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "country",
            description: "The `Country` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Country",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "countryEdge",
            description: "An edge for our `Country`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Country`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CountriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CountriesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreateCountryInput",
        description: "All input for the create `Country` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "country",
            description: "The `Country` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "CountryInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CountryInput",
        description: "An input for mutations affecting `Country`",
        fields: null,
        inputFields: [
          {
            name: "countryId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "country",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreateCustomerPayload",
        description: "The output of our create `Customer` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customer",
            description: "The `Customer` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Customer",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressByAddressId",
            description:
              "Reads a single `Address` that is related to this `Customer`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerEdge",
            description: "An edge for our `Customer`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Customer`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CustomersOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CustomersEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreateCustomerInput",
        description: "All input for the create `Customer` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "customer",
            description: "The `Customer` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "CustomerInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CustomerInput",
        description: "An input for mutations affecting `Customer`",
        fields: null,
        inputFields: [
          {
            name: "customerId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "storeId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "firstName",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "lastName",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "email",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "addressId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "activebool",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Boolean",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "createDate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Date",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "active",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreateFilmPayload",
        description: "The output of our create `Film` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "film",
            description: "The `Film` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "languageByLanguageId",
            description:
              "Reads a single `Language` that is related to this `Film`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Language",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmEdge",
            description: "An edge for our `Film`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Film`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreateFilmInput",
        description: "All input for the create `Film` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "film",
            description: "The `Film` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "FilmInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "FilmInput",
        description: "An input for mutations affecting `Film`",
        fields: null,
        inputFields: [
          {
            name: "filmId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "title",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "description",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "releaseYear",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Year",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "languageId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "rentalDuration",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rentalRate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "length",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "replacementCost",
            description: null,
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rating",
            description: null,
            type: {
              kind: "ENUM",
              name: "MpaaRating",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "specialFeatures",
            description: null,
            type: {
              kind: "LIST",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "fulltext",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreateFilmActorPayload",
        description: "The output of our create `FilmActor` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmActor",
            description: "The `FilmActor` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "FilmActor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actorByActorId",
            description:
              "Reads a single `Actor` that is related to this `FilmActor`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Actor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmByFilmId",
            description:
              "Reads a single `Film` that is related to this `FilmActor`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmActorEdge",
            description: "An edge for our `FilmActor`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `FilmActor`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmActorsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmActorsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreateFilmActorInput",
        description: "All input for the create `FilmActor` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "filmActor",
            description: "The `FilmActor` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "FilmActorInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "FilmActorInput",
        description: "An input for mutations affecting `FilmActor`",
        fields: null,
        inputFields: [
          {
            name: "actorId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "filmId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreateFilmCategoryPayload",
        description: "The output of our create `FilmCategory` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmCategory",
            description:
              "The `FilmCategory` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "FilmCategory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmByFilmId",
            description:
              "Reads a single `Film` that is related to this `FilmCategory`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "categoryByCategoryId",
            description:
              "Reads a single `Category` that is related to this `FilmCategory`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Category",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmCategoryEdge",
            description:
              "An edge for our `FilmCategory`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `FilmCategory`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmCategoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmCategoriesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreateFilmCategoryInput",
        description: "All input for the create `FilmCategory` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "filmCategory",
            description: "The `FilmCategory` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "FilmCategoryInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "FilmCategoryInput",
        description: "An input for mutations affecting `FilmCategory`",
        fields: null,
        inputFields: [
          {
            name: "filmId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "categoryId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreateInventoryPayload",
        description: "The output of our create `Inventory` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventory",
            description: "The `Inventory` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Inventory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmByFilmId",
            description:
              "Reads a single `Film` that is related to this `Inventory`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventoryEdge",
            description: "An edge for our `Inventory`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Inventory`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "InventoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "InventoriesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreateInventoryInput",
        description: "All input for the create `Inventory` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "inventory",
            description: "The `Inventory` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "InventoryInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "InventoryInput",
        description: "An input for mutations affecting `Inventory`",
        fields: null,
        inputFields: [
          {
            name: "inventoryId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "filmId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "storeId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreateLanguagePayload",
        description: "The output of our create `Language` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "language",
            description: "The `Language` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Language",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "languageEdge",
            description: "An edge for our `Language`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Language`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "LanguagesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "LanguagesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreateLanguageInput",
        description: "All input for the create `Language` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "language",
            description: "The `Language` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "LanguageInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "LanguageInput",
        description: "An input for mutations affecting `Language`",
        fields: null,
        inputFields: [
          {
            name: "languageId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "name",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreatePaymentPayload",
        description: "The output of our create `Payment` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "payment",
            description: "The `Payment` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Payment",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerByCustomerId",
            description:
              "Reads a single `Customer` that is related to this `Payment`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Customer",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffByStaffId",
            description:
              "Reads a single `Staff` that is related to this `Payment`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalByRentalId",
            description:
              "Reads a single `Rental` that is related to this `Payment`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Rental",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "paymentEdge",
            description: "An edge for our `Payment`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Payment`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "PaymentsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "PaymentsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreatePaymentInput",
        description: "All input for the create `Payment` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "payment",
            description: "The `Payment` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "PaymentInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "PaymentInput",
        description: "An input for mutations affecting `Payment`",
        fields: null,
        inputFields: [
          {
            name: "paymentId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "customerId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "staffId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "rentalId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "amount",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "BigFloat",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "paymentDate",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreateRentalPayload",
        description: "The output of our create `Rental` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rental",
            description: "The `Rental` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Rental",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventoryByInventoryId",
            description:
              "Reads a single `Inventory` that is related to this `Rental`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Inventory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerByCustomerId",
            description:
              "Reads a single `Customer` that is related to this `Rental`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Customer",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffByStaffId",
            description:
              "Reads a single `Staff` that is related to this `Rental`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalEdge",
            description: "An edge for our `Rental`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Rental`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "RentalsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "RentalsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreateRentalInput",
        description: "All input for the create `Rental` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rental",
            description: "The `Rental` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "RentalInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "RentalInput",
        description: "An input for mutations affecting `Rental`",
        fields: null,
        inputFields: [
          {
            name: "rentalId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rentalDate",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Datetime",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "inventoryId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "customerId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "returnDate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "staffId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreateStaffPayload",
        description: "The output of our create `Staff` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staff",
            description: "The `Staff` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressByAddressId",
            description:
              "Reads a single `Address` that is related to this `Staff`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffEdge",
            description: "An edge for our `Staff`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Staff`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "StaffOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "StaffEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreateStaffInput",
        description: "All input for the create `Staff` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "staff",
            description: "The `Staff` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "StaffInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "StaffInput",
        description: "An input for mutations affecting `Staff`",
        fields: null,
        inputFields: [
          {
            name: "staffId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "firstName",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "lastName",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "addressId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "email",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "storeId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "active",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Boolean",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "username",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "password",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "picture",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "CreateStorePayload",
        description: "The output of our create `Store` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "store",
            description: "The `Store` that was created by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Store",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffByManagerStaffId",
            description:
              "Reads a single `Staff` that is related to this `Store`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressByAddressId",
            description:
              "Reads a single `Address` that is related to this `Store`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "storeEdge",
            description: "An edge for our `Store`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Store`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "StoresOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "StoresEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CreateStoreInput",
        description: "All input for the create `Store` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "store",
            description: "The `Store` to be created by this mutation.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "StoreInput",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "StoreInput",
        description: "An input for mutations affecting `Store`",
        fields: null,
        inputFields: [
          {
            name: "storeId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "managerStaffId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "addressId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdateActorPayload",
        description: "The output of our update `Actor` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actor",
            description: "The `Actor` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Actor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actorEdge",
            description: "An edge for our `Actor`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Actor`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "ActorsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "ActorsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateActorInput",
        description: "All input for the `updateActor` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Actor` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "actorPatch",
            description:
              "An object where the defined keys will be set on the `Actor` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "ActorPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "ActorPatch",
        description:
          "Represents an update to a `Actor`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "actorId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "firstName",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastName",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateActorByActorIdInput",
        description: "All input for the `updateActorByActorId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "actorPatch",
            description:
              "An object where the defined keys will be set on the `Actor` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "ActorPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "actorId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdateAddressPayload",
        description: "The output of our update `Address` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "address",
            description: "The `Address` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "cityByCityId",
            description:
              "Reads a single `City` that is related to this `Address`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "City",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressEdge",
            description: "An edge for our `Address`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Address`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "AddressesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "AddressesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateAddressInput",
        description: "All input for the `updateAddress` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Address` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "addressPatch",
            description:
              "An object where the defined keys will be set on the `Address` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "AddressPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "AddressPatch",
        description:
          "Represents an update to a `Address`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "addressId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "address",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "address2",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "district",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "cityId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "postalCode",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "phone",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateAddressByAddressIdInput",
        description: "All input for the `updateAddressByAddressId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "addressPatch",
            description:
              "An object where the defined keys will be set on the `Address` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "AddressPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "addressId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdateCategoryPayload",
        description: "The output of our update `Category` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "category",
            description: "The `Category` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Category",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "categoryEdge",
            description: "An edge for our `Category`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Category`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CategoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CategoriesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateCategoryInput",
        description: "All input for the `updateCategory` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Category` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "categoryPatch",
            description:
              "An object where the defined keys will be set on the `Category` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "CategoryPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CategoryPatch",
        description:
          "Represents an update to a `Category`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "categoryId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "name",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateCategoryByCategoryIdInput",
        description: "All input for the `updateCategoryByCategoryId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "categoryPatch",
            description:
              "An object where the defined keys will be set on the `Category` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "CategoryPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "categoryId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdateCityPayload",
        description: "The output of our update `City` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "city",
            description: "The `City` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "City",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "countryByCountryId",
            description:
              "Reads a single `Country` that is related to this `City`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Country",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "cityEdge",
            description: "An edge for our `City`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `City`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CitiesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CitiesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateCityInput",
        description: "All input for the `updateCity` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `City` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "cityPatch",
            description:
              "An object where the defined keys will be set on the `City` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "CityPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CityPatch",
        description:
          "Represents an update to a `City`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "cityId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "city",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "countryId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateCityByCityIdInput",
        description: "All input for the `updateCityByCityId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "cityPatch",
            description:
              "An object where the defined keys will be set on the `City` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "CityPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "cityId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdateCountryPayload",
        description: "The output of our update `Country` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "country",
            description: "The `Country` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Country",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "countryEdge",
            description: "An edge for our `Country`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Country`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CountriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CountriesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateCountryInput",
        description: "All input for the `updateCountry` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Country` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "countryPatch",
            description:
              "An object where the defined keys will be set on the `Country` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "CountryPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CountryPatch",
        description:
          "Represents an update to a `Country`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "countryId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "country",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateCountryByCountryIdInput",
        description: "All input for the `updateCountryByCountryId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "countryPatch",
            description:
              "An object where the defined keys will be set on the `Country` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "CountryPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "countryId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdateCustomerPayload",
        description: "The output of our update `Customer` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customer",
            description: "The `Customer` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Customer",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressByAddressId",
            description:
              "Reads a single `Address` that is related to this `Customer`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerEdge",
            description: "An edge for our `Customer`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Customer`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CustomersOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CustomersEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateCustomerInput",
        description: "All input for the `updateCustomer` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Customer` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "customerPatch",
            description:
              "An object where the defined keys will be set on the `Customer` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "CustomerPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "CustomerPatch",
        description:
          "Represents an update to a `Customer`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "customerId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "storeId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "firstName",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastName",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "email",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "addressId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "activebool",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Boolean",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "createDate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Date",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "active",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateCustomerByCustomerIdInput",
        description: "All input for the `updateCustomerByCustomerId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "customerPatch",
            description:
              "An object where the defined keys will be set on the `Customer` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "CustomerPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "customerId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdateFilmPayload",
        description: "The output of our update `Film` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "film",
            description: "The `Film` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "languageByLanguageId",
            description:
              "Reads a single `Language` that is related to this `Film`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Language",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmEdge",
            description: "An edge for our `Film`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Film`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateFilmInput",
        description: "All input for the `updateFilm` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Film` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "filmPatch",
            description:
              "An object where the defined keys will be set on the `Film` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "FilmPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "FilmPatch",
        description:
          "Represents an update to a `Film`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "filmId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "title",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "description",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "releaseYear",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Year",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "languageId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rentalDuration",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rentalRate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "length",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "replacementCost",
            description: null,
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rating",
            description: null,
            type: {
              kind: "ENUM",
              name: "MpaaRating",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "specialFeatures",
            description: null,
            type: {
              kind: "LIST",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "fulltext",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateFilmByFilmIdInput",
        description: "All input for the `updateFilmByFilmId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "filmPatch",
            description:
              "An object where the defined keys will be set on the `Film` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "FilmPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "filmId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdateFilmActorPayload",
        description: "The output of our update `FilmActor` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmActor",
            description: "The `FilmActor` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "FilmActor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actorByActorId",
            description:
              "Reads a single `Actor` that is related to this `FilmActor`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Actor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmByFilmId",
            description:
              "Reads a single `Film` that is related to this `FilmActor`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmActorEdge",
            description: "An edge for our `FilmActor`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `FilmActor`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmActorsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmActorsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateFilmActorInput",
        description: "All input for the `updateFilmActor` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `FilmActor` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "filmActorPatch",
            description:
              "An object where the defined keys will be set on the `FilmActor` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "FilmActorPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "FilmActorPatch",
        description:
          "Represents an update to a `FilmActor`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "actorId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "filmId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateFilmActorByActorIdAndFilmIdInput",
        description:
          "All input for the `updateFilmActorByActorIdAndFilmId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "filmActorPatch",
            description:
              "An object where the defined keys will be set on the `FilmActor` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "FilmActorPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "actorId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "filmId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdateFilmCategoryPayload",
        description: "The output of our update `FilmCategory` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmCategory",
            description:
              "The `FilmCategory` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "FilmCategory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmByFilmId",
            description:
              "Reads a single `Film` that is related to this `FilmCategory`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "categoryByCategoryId",
            description:
              "Reads a single `Category` that is related to this `FilmCategory`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Category",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmCategoryEdge",
            description:
              "An edge for our `FilmCategory`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `FilmCategory`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmCategoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmCategoriesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateFilmCategoryInput",
        description: "All input for the `updateFilmCategory` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `FilmCategory` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "filmCategoryPatch",
            description:
              "An object where the defined keys will be set on the `FilmCategory` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "FilmCategoryPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "FilmCategoryPatch",
        description:
          "Represents an update to a `FilmCategory`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "filmId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "categoryId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateFilmCategoryByFilmIdAndCategoryIdInput",
        description:
          "All input for the `updateFilmCategoryByFilmIdAndCategoryId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "filmCategoryPatch",
            description:
              "An object where the defined keys will be set on the `FilmCategory` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "FilmCategoryPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "filmId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "categoryId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdateInventoryPayload",
        description: "The output of our update `Inventory` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventory",
            description: "The `Inventory` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Inventory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmByFilmId",
            description:
              "Reads a single `Film` that is related to this `Inventory`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventoryEdge",
            description: "An edge for our `Inventory`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Inventory`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "InventoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "InventoriesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateInventoryInput",
        description: "All input for the `updateInventory` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Inventory` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "inventoryPatch",
            description:
              "An object where the defined keys will be set on the `Inventory` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "InventoryPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "InventoryPatch",
        description:
          "Represents an update to a `Inventory`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "inventoryId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "filmId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "storeId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateInventoryByInventoryIdInput",
        description:
          "All input for the `updateInventoryByInventoryId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "inventoryPatch",
            description:
              "An object where the defined keys will be set on the `Inventory` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "InventoryPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "inventoryId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdateLanguagePayload",
        description: "The output of our update `Language` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "language",
            description: "The `Language` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Language",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "languageEdge",
            description: "An edge for our `Language`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Language`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "LanguagesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "LanguagesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateLanguageInput",
        description: "All input for the `updateLanguage` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Language` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "languagePatch",
            description:
              "An object where the defined keys will be set on the `Language` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "LanguagePatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "LanguagePatch",
        description:
          "Represents an update to a `Language`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "languageId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "name",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateLanguageByLanguageIdInput",
        description: "All input for the `updateLanguageByLanguageId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "languagePatch",
            description:
              "An object where the defined keys will be set on the `Language` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "LanguagePatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "languageId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdatePaymentPayload",
        description: "The output of our update `Payment` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "payment",
            description: "The `Payment` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Payment",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerByCustomerId",
            description:
              "Reads a single `Customer` that is related to this `Payment`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Customer",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffByStaffId",
            description:
              "Reads a single `Staff` that is related to this `Payment`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalByRentalId",
            description:
              "Reads a single `Rental` that is related to this `Payment`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Rental",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "paymentEdge",
            description: "An edge for our `Payment`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Payment`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "PaymentsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "PaymentsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdatePaymentInput",
        description: "All input for the `updatePayment` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Payment` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "paymentPatch",
            description:
              "An object where the defined keys will be set on the `Payment` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "PaymentPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "PaymentPatch",
        description:
          "Represents an update to a `Payment`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "paymentId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "customerId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "staffId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rentalId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "amount",
            description: null,
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "paymentDate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdatePaymentByPaymentIdInput",
        description: "All input for the `updatePaymentByPaymentId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "paymentPatch",
            description:
              "An object where the defined keys will be set on the `Payment` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "PaymentPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "paymentId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdateRentalPayload",
        description: "The output of our update `Rental` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rental",
            description: "The `Rental` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Rental",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventoryByInventoryId",
            description:
              "Reads a single `Inventory` that is related to this `Rental`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Inventory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerByCustomerId",
            description:
              "Reads a single `Customer` that is related to this `Rental`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Customer",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffByStaffId",
            description:
              "Reads a single `Staff` that is related to this `Rental`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalEdge",
            description: "An edge for our `Rental`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Rental`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "RentalsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "RentalsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateRentalInput",
        description: "All input for the `updateRental` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Rental` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "rentalPatch",
            description:
              "An object where the defined keys will be set on the `Rental` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "RentalPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "RentalPatch",
        description:
          "Represents an update to a `Rental`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "rentalId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rentalDate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "inventoryId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "customerId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "returnDate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "staffId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateRentalByRentalIdInput",
        description: "All input for the `updateRentalByRentalId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rentalPatch",
            description:
              "An object where the defined keys will be set on the `Rental` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "RentalPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "rentalId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdateStaffPayload",
        description: "The output of our update `Staff` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staff",
            description: "The `Staff` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressByAddressId",
            description:
              "Reads a single `Address` that is related to this `Staff`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffEdge",
            description: "An edge for our `Staff`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Staff`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "StaffOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "StaffEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateStaffInput",
        description: "All input for the `updateStaff` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Staff` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "staffPatch",
            description:
              "An object where the defined keys will be set on the `Staff` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "StaffPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "StaffPatch",
        description:
          "Represents an update to a `Staff`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "staffId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "firstName",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastName",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "addressId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "email",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "storeId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "active",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Boolean",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "username",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "password",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "picture",
            description: null,
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateStaffByStaffIdInput",
        description: "All input for the `updateStaffByStaffId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "staffPatch",
            description:
              "An object where the defined keys will be set on the `Staff` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "StaffPatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "staffId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "UpdateStorePayload",
        description: "The output of our update `Store` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "store",
            description: "The `Store` that was updated by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Store",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffByManagerStaffId",
            description:
              "Reads a single `Staff` that is related to this `Store`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressByAddressId",
            description:
              "Reads a single `Address` that is related to this `Store`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "storeEdge",
            description: "An edge for our `Store`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Store`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "StoresOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "StoresEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateStoreInput",
        description: "All input for the `updateStore` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Store` to be updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "storePatch",
            description:
              "An object where the defined keys will be set on the `Store` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "StorePatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "StorePatch",
        description:
          "Represents an update to a `Store`. Fields that are set will be updated.",
        fields: null,
        inputFields: [
          {
            name: "storeId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "managerStaffId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "addressId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "lastUpdate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "UpdateStoreByStoreIdInput",
        description: "All input for the `updateStoreByStoreId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "storePatch",
            description:
              "An object where the defined keys will be set on the `Store` being updated.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "INPUT_OBJECT",
                name: "StorePatch",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "storeId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeleteActorPayload",
        description: "The output of our delete `Actor` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actor",
            description: "The `Actor` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Actor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedActorId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actorEdge",
            description: "An edge for our `Actor`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Actor`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "ActorsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "ActorsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteActorInput",
        description: "All input for the `deleteActor` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Actor` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteActorByActorIdInput",
        description: "All input for the `deleteActorByActorId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "actorId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeleteAddressPayload",
        description: "The output of our delete `Address` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "address",
            description: "The `Address` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedAddressId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "cityByCityId",
            description:
              "Reads a single `City` that is related to this `Address`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "City",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressEdge",
            description: "An edge for our `Address`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Address`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "AddressesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "AddressesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteAddressInput",
        description: "All input for the `deleteAddress` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Address` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteAddressByAddressIdInput",
        description: "All input for the `deleteAddressByAddressId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "addressId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeleteCategoryPayload",
        description: "The output of our delete `Category` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "category",
            description: "The `Category` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Category",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedCategoryId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "categoryEdge",
            description: "An edge for our `Category`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Category`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CategoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CategoriesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteCategoryInput",
        description: "All input for the `deleteCategory` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Category` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteCategoryByCategoryIdInput",
        description: "All input for the `deleteCategoryByCategoryId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "categoryId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeleteCityPayload",
        description: "The output of our delete `City` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "city",
            description: "The `City` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "City",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedCityId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "countryByCountryId",
            description:
              "Reads a single `Country` that is related to this `City`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Country",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "cityEdge",
            description: "An edge for our `City`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `City`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CitiesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CitiesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteCityInput",
        description: "All input for the `deleteCity` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `City` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteCityByCityIdInput",
        description: "All input for the `deleteCityByCityId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "cityId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeleteCountryPayload",
        description: "The output of our delete `Country` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "country",
            description: "The `Country` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Country",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedCountryId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "countryEdge",
            description: "An edge for our `Country`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Country`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CountriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CountriesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteCountryInput",
        description: "All input for the `deleteCountry` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Country` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteCountryByCountryIdInput",
        description: "All input for the `deleteCountryByCountryId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "countryId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeleteCustomerPayload",
        description: "The output of our delete `Customer` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customer",
            description: "The `Customer` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Customer",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedCustomerId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressByAddressId",
            description:
              "Reads a single `Address` that is related to this `Customer`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerEdge",
            description: "An edge for our `Customer`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Customer`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "CustomersOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "CustomersEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteCustomerInput",
        description: "All input for the `deleteCustomer` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Customer` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteCustomerByCustomerIdInput",
        description: "All input for the `deleteCustomerByCustomerId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "customerId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeleteFilmPayload",
        description: "The output of our delete `Film` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "film",
            description: "The `Film` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedFilmId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "languageByLanguageId",
            description:
              "Reads a single `Language` that is related to this `Film`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Language",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmEdge",
            description: "An edge for our `Film`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Film`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteFilmInput",
        description: "All input for the `deleteFilm` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Film` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteFilmByFilmIdInput",
        description: "All input for the `deleteFilmByFilmId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "filmId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeleteFilmActorPayload",
        description: "The output of our delete `FilmActor` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmActor",
            description: "The `FilmActor` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "FilmActor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedFilmActorId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "actorByActorId",
            description:
              "Reads a single `Actor` that is related to this `FilmActor`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Actor",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmByFilmId",
            description:
              "Reads a single `Film` that is related to this `FilmActor`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmActorEdge",
            description: "An edge for our `FilmActor`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `FilmActor`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmActorsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmActorsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteFilmActorInput",
        description: "All input for the `deleteFilmActor` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `FilmActor` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteFilmActorByActorIdAndFilmIdInput",
        description:
          "All input for the `deleteFilmActorByActorIdAndFilmId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "actorId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "filmId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeleteFilmCategoryPayload",
        description: "The output of our delete `FilmCategory` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmCategory",
            description:
              "The `FilmCategory` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "FilmCategory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedFilmCategoryId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmByFilmId",
            description:
              "Reads a single `Film` that is related to this `FilmCategory`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "categoryByCategoryId",
            description:
              "Reads a single `Category` that is related to this `FilmCategory`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Category",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmCategoryEdge",
            description:
              "An edge for our `FilmCategory`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `FilmCategory`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "FilmCategoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "FilmCategoriesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteFilmCategoryInput",
        description: "All input for the `deleteFilmCategory` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `FilmCategory` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteFilmCategoryByFilmIdAndCategoryIdInput",
        description:
          "All input for the `deleteFilmCategoryByFilmIdAndCategoryId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "filmId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
          {
            name: "categoryId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeleteInventoryPayload",
        description: "The output of our delete `Inventory` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventory",
            description: "The `Inventory` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Inventory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedInventoryId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "filmByFilmId",
            description:
              "Reads a single `Film` that is related to this `Inventory`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Film",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventoryEdge",
            description: "An edge for our `Inventory`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Inventory`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "InventoriesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "InventoriesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteInventoryInput",
        description: "All input for the `deleteInventory` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Inventory` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteInventoryByInventoryIdInput",
        description:
          "All input for the `deleteInventoryByInventoryId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "inventoryId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeleteLanguagePayload",
        description: "The output of our delete `Language` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "language",
            description: "The `Language` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Language",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedLanguageId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "languageEdge",
            description: "An edge for our `Language`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Language`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "LanguagesOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "LanguagesEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteLanguageInput",
        description: "All input for the `deleteLanguage` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Language` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteLanguageByLanguageIdInput",
        description: "All input for the `deleteLanguageByLanguageId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "languageId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeletePaymentPayload",
        description: "The output of our delete `Payment` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "payment",
            description: "The `Payment` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Payment",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedPaymentId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerByCustomerId",
            description:
              "Reads a single `Customer` that is related to this `Payment`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Customer",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffByStaffId",
            description:
              "Reads a single `Staff` that is related to this `Payment`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalByRentalId",
            description:
              "Reads a single `Rental` that is related to this `Payment`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Rental",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "paymentEdge",
            description: "An edge for our `Payment`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Payment`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "PaymentsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "PaymentsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeletePaymentInput",
        description: "All input for the `deletePayment` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Payment` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeletePaymentByPaymentIdInput",
        description: "All input for the `deletePaymentByPaymentId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "paymentId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeleteRentalPayload",
        description: "The output of our delete `Rental` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rental",
            description: "The `Rental` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Rental",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedRentalId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inventoryByInventoryId",
            description:
              "Reads a single `Inventory` that is related to this `Rental`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Inventory",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customerByCustomerId",
            description:
              "Reads a single `Customer` that is related to this `Rental`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Customer",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffByStaffId",
            description:
              "Reads a single `Staff` that is related to this `Rental`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "rentalEdge",
            description: "An edge for our `Rental`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Rental`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "RentalsOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "RentalsEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteRentalInput",
        description: "All input for the `deleteRental` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Rental` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteRentalByRentalIdInput",
        description: "All input for the `deleteRentalByRentalId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "rentalId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeleteStaffPayload",
        description: "The output of our delete `Staff` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staff",
            description: "The `Staff` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedStaffId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressByAddressId",
            description:
              "Reads a single `Address` that is related to this `Staff`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffEdge",
            description: "An edge for our `Staff`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Staff`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "StaffOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "StaffEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteStaffInput",
        description: "All input for the `deleteStaff` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Staff` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteStaffByStaffIdInput",
        description: "All input for the `deleteStaffByStaffId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "staffId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "DeleteStorePayload",
        description: "The output of our delete `Store` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "store",
            description: "The `Store` that was deleted by this mutation.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Store",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deletedStoreId",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "ID",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "staffByManagerStaffId",
            description:
              "Reads a single `Staff` that is related to this `Store`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Staff",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "addressByAddressId",
            description:
              "Reads a single `Address` that is related to this `Store`.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Address",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "storeEdge",
            description: "An edge for our `Store`. May be used by Relay 1.",
            args: [
              {
                name: "orderBy",
                description: "The method to use when ordering `Store`.",
                type: {
                  kind: "LIST",
                  name: null,
                  ofType: {
                    kind: "NON_NULL",
                    name: null,
                    ofType: {
                      kind: "ENUM",
                      name: "StoresOrderBy",
                      ofType: null,
                    },
                  },
                },
                defaultValue: "[PRIMARY_KEY_ASC]",
              },
            ],
            type: {
              kind: "OBJECT",
              name: "StoresEdge",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteStoreInput",
        description: "All input for the `deleteStore` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "nodeId",
            description:
              "The globally unique `ID` which will identify a single `Store` to be deleted.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "ID",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "DeleteStoreByStoreIdInput",
        description: "All input for the `deleteStoreByStoreId` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "storeId",
            description: null,
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "FilmInStockPayload",
        description: "The output of our `filmInStock` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pFilmCounts",
            description: null,
            args: [],
            type: {
              kind: "LIST",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "FilmInStockInput",
        description: "All input for the `filmInStock` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "pFilmId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "pStoreId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "FilmNotInStockPayload",
        description: "The output of our `filmNotInStock` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "pFilmCounts",
            description: null,
            args: [],
            type: {
              kind: "LIST",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Int",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "FilmNotInStockInput",
        description: "All input for the `filmNotInStock` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "pFilmId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "pStoreId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "GetCustomerBalancePayload",
        description: "The output of our `getCustomerBalance` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "bigFloat",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "GetCustomerBalanceInput",
        description: "All input for the `getCustomerBalance` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "pCustomerId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "pEffectiveDate",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Datetime",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "InventoryHeldByCustomerPayload",
        description: "The output of our `inventoryHeldByCustomer` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "integer",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "InventoryHeldByCustomerInput",
        description: "All input for the `inventoryHeldByCustomer` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "pInventoryId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "InventoryInStockPayload",
        description: "The output of our `inventoryInStock` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "boolean",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "Boolean",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "InventoryInStockInput",
        description: "All input for the `inventoryInStock` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "pInventoryId",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "RewardsReportPayload",
        description: "The output of our `rewardsReport` mutation.",
        fields: [
          {
            name: "clientMutationId",
            description:
              "The exact same `clientMutationId` that was provided in the mutation input,\nunchanged and unused. May be used by a client to track mutations.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "customers",
            description: null,
            args: [],
            type: {
              kind: "LIST",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "Customer",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "query",
            description:
              "Our root query field type. Allows us to run any query from our mutation payload.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "Query",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "INPUT_OBJECT",
        name: "RewardsReportInput",
        description: "All input for the `rewardsReport` mutation.",
        fields: null,
        inputFields: [
          {
            name: "clientMutationId",
            description:
              "An arbitrary string value with no semantic meaning. Will be included in the\npayload verbatim. May be used to track mutations by the client.",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "minMonthlyPurchases",
            description: null,
            type: {
              kind: "SCALAR",
              name: "Int",
              ofType: null,
            },
            defaultValue: null,
          },
          {
            name: "minDollarAmountPurchased",
            description: null,
            type: {
              kind: "SCALAR",
              name: "BigFloat",
              ofType: null,
            },
            defaultValue: null,
          },
        ],
        interfaces: null,
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "__Schema",
        description:
          "A GraphQL Schema defines the capabilities of a GraphQL server. It exposes all available types and directives on the server, as well as the entry points for query, mutation, and subscription operations.",
        fields: [
          {
            name: "description",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "types",
            description: "A list of all types supported by this server.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "__Type",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "queryType",
            description: "The type that query operations will be rooted at.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "__Type",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "mutationType",
            description:
              "If this server supports mutation, the type that mutation operations will be rooted at.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "__Type",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "subscriptionType",
            description:
              "If this server support subscription, the type that subscription operations will be rooted at.",
            args: [],
            type: {
              kind: "OBJECT",
              name: "__Type",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "directives",
            description: "A list of all directives supported by this server.",
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "__Directive",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "__Type",
        description:
          "The fundamental unit of any GraphQL Schema is the type. There are many kinds of types in GraphQL as represented by the `__TypeKind` enum.\n\nDepending on the kind of a type, certain fields describe information about that type. Scalar types provide no information beyond a name, description and optional `specifiedByUrl`, while Enum types provide their values. Object and Interface types provide the fields they describe. Abstract types, Union and Interface, provide the Object types possible at runtime. List and NonNull types compose other types.",
        fields: [
          {
            name: "kind",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "ENUM",
                name: "__TypeKind",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "name",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "description",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "specifiedByUrl",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "fields",
            description: null,
            args: [
              {
                name: "includeDeprecated",
                description: null,
                type: {
                  kind: "SCALAR",
                  name: "Boolean",
                  ofType: null,
                },
                defaultValue: "false",
              },
            ],
            type: {
              kind: "LIST",
              name: null,
              ofType: {
                kind: "NON_NULL",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "__Field",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "interfaces",
            description: null,
            args: [],
            type: {
              kind: "LIST",
              name: null,
              ofType: {
                kind: "NON_NULL",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "__Type",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "possibleTypes",
            description: null,
            args: [],
            type: {
              kind: "LIST",
              name: null,
              ofType: {
                kind: "NON_NULL",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "__Type",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "enumValues",
            description: null,
            args: [
              {
                name: "includeDeprecated",
                description: null,
                type: {
                  kind: "SCALAR",
                  name: "Boolean",
                  ofType: null,
                },
                defaultValue: "false",
              },
            ],
            type: {
              kind: "LIST",
              name: null,
              ofType: {
                kind: "NON_NULL",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "__EnumValue",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "inputFields",
            description: null,
            args: [
              {
                name: "includeDeprecated",
                description: null,
                type: {
                  kind: "SCALAR",
                  name: "Boolean",
                  ofType: null,
                },
                defaultValue: "false",
              },
            ],
            type: {
              kind: "LIST",
              name: null,
              ofType: {
                kind: "NON_NULL",
                name: null,
                ofType: {
                  kind: "OBJECT",
                  name: "__InputValue",
                  ofType: null,
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ofType",
            description: null,
            args: [],
            type: {
              kind: "OBJECT",
              name: "__Type",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "__TypeKind",
        description:
          "An enum describing what kind of type a given `__Type` is.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "SCALAR",
            description: "Indicates this type is a scalar.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "OBJECT",
            description:
              "Indicates this type is an object. `fields` and `interfaces` are valid fields.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "INTERFACE",
            description:
              "Indicates this type is an interface. `fields`, `interfaces`, and `possibleTypes` are valid fields.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "UNION",
            description:
              "Indicates this type is a union. `possibleTypes` is a valid field.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ENUM",
            description:
              "Indicates this type is an enum. `enumValues` is a valid field.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "INPUT_OBJECT",
            description:
              "Indicates this type is an input object. `inputFields` is a valid field.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "LIST",
            description:
              "Indicates this type is a list. `ofType` is a valid field.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "NON_NULL",
            description:
              "Indicates this type is a non-null. `ofType` is a valid field.",
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "__Field",
        description:
          "Object and Interface types are described by a list of Fields, each of which has a name, potentially a list of arguments, and a return type.",
        fields: [
          {
            name: "name",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "description",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "args",
            description: null,
            args: [
              {
                name: "includeDeprecated",
                description: null,
                type: {
                  kind: "SCALAR",
                  name: "Boolean",
                  ofType: null,
                },
                defaultValue: "false",
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "__InputValue",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "type",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "__Type",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "isDeprecated",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Boolean",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deprecationReason",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "__InputValue",
        description:
          "Arguments provided to Fields or Directives and the input fields of an InputObject are represented as Input Values which describe their type and optionally a default value.",
        fields: [
          {
            name: "name",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "description",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "type",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "OBJECT",
                name: "__Type",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "defaultValue",
            description:
              "A GraphQL-formatted string representing the default value for this input value.",
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "isDeprecated",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Boolean",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deprecationReason",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "__EnumValue",
        description:
          "One possible value for a given Enum. Enum values are unique values, not a placeholder for a string or numeric value. However an Enum value is returned in a JSON response as a string.",
        fields: [
          {
            name: "name",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "description",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "isDeprecated",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Boolean",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "deprecationReason",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "OBJECT",
        name: "__Directive",
        description:
          "A Directive provides a way to describe alternate runtime execution and type validation behavior in a GraphQL document.\n\nIn some cases, you need to provide options to alter GraphQL's execution behavior in ways field arguments will not suffice, such as conditionally including or skipping a field. Directives provide this by describing additional information to the executor.",
        fields: [
          {
            name: "name",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "description",
            description: null,
            args: [],
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "isRepeatable",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Boolean",
                ofType: null,
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "locations",
            description: null,
            args: [],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "ENUM",
                    name: "__DirectiveLocation",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "args",
            description: null,
            args: [
              {
                name: "includeDeprecated",
                description: null,
                type: {
                  kind: "SCALAR",
                  name: "Boolean",
                  ofType: null,
                },
                defaultValue: "false",
              },
            ],
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "LIST",
                name: null,
                ofType: {
                  kind: "NON_NULL",
                  name: null,
                  ofType: {
                    kind: "OBJECT",
                    name: "__InputValue",
                    ofType: null,
                  },
                },
              },
            },
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        inputFields: null,
        interfaces: [],
        enumValues: null,
        possibleTypes: null,
      },
      {
        kind: "ENUM",
        name: "__DirectiveLocation",
        description:
          "A Directive can be adjacent to many parts of the GraphQL language, a __DirectiveLocation describes one such possible adjacencies.",
        fields: null,
        inputFields: null,
        interfaces: null,
        enumValues: [
          {
            name: "QUERY",
            description: "Location adjacent to a query operation.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "MUTATION",
            description: "Location adjacent to a mutation operation.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "SUBSCRIPTION",
            description: "Location adjacent to a subscription operation.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FIELD",
            description: "Location adjacent to a field.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FRAGMENT_DEFINITION",
            description: "Location adjacent to a fragment definition.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FRAGMENT_SPREAD",
            description: "Location adjacent to a fragment spread.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "INLINE_FRAGMENT",
            description: "Location adjacent to an inline fragment.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "VARIABLE_DEFINITION",
            description: "Location adjacent to a variable definition.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "SCHEMA",
            description: "Location adjacent to a schema definition.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "SCALAR",
            description: "Location adjacent to a scalar definition.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "OBJECT",
            description: "Location adjacent to an object type definition.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "FIELD_DEFINITION",
            description: "Location adjacent to a field definition.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ARGUMENT_DEFINITION",
            description: "Location adjacent to an argument definition.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "INTERFACE",
            description: "Location adjacent to an interface definition.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "UNION",
            description: "Location adjacent to a union definition.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ENUM",
            description: "Location adjacent to an enum definition.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "ENUM_VALUE",
            description: "Location adjacent to an enum value definition.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "INPUT_OBJECT",
            description:
              "Location adjacent to an input object type definition.",
            isDeprecated: false,
            deprecationReason: null,
          },
          {
            name: "INPUT_FIELD_DEFINITION",
            description:
              "Location adjacent to an input object field definition.",
            isDeprecated: false,
            deprecationReason: null,
          },
        ],
        possibleTypes: null,
      },
    ],
    directives: [
      {
        name: "include",
        description:
          "Directs the executor to include this field or fragment only when the `if` argument is true.",
        locations: ["FIELD", "FRAGMENT_SPREAD", "INLINE_FRAGMENT"],
        args: [
          {
            name: "if",
            description: "Included when true.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Boolean",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
      },
      {
        name: "skip",
        description:
          "Directs the executor to skip this field or fragment when the `if` argument is true.",
        locations: ["FIELD", "FRAGMENT_SPREAD", "INLINE_FRAGMENT"],
        args: [
          {
            name: "if",
            description: "Skipped when true.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "Boolean",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
      },
      {
        name: "deprecated",
        description:
          "Marks an element of a GraphQL schema as no longer supported.",
        locations: [
          "FIELD_DEFINITION",
          "ARGUMENT_DEFINITION",
          "INPUT_FIELD_DEFINITION",
          "ENUM_VALUE",
        ],
        args: [
          {
            name: "reason",
            description:
              "Explains why this element was deprecated, usually also including a suggestion for how to access supported similar data. Formatted using the Markdown syntax, as specified by [CommonMark](https://commonmark.org/).",
            type: {
              kind: "SCALAR",
              name: "String",
              ofType: null,
            },
            defaultValue: '"No longer supported"',
          },
        ],
      },
      {
        name: "specifiedBy",
        description:
          "Exposes a URL that specifies the behaviour of this scalar.",
        locations: ["SCALAR"],
        args: [
          {
            name: "url",
            description: "The URL that specifies the behaviour of this scalar.",
            type: {
              kind: "NON_NULL",
              name: null,
              ofType: {
                kind: "SCALAR",
                name: "String",
                ofType: null,
              },
            },
            defaultValue: null,
          },
        ],
      },
    ],
  },
};

const objects = meta.__schema.types.filter((t) => t === "OBJECT");

export const graphqlMeta = meta;
