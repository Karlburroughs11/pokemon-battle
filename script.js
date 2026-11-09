
const form = document.querySelector("#battle-form");
const pokemon1Input = document.querySelector("#pokemon1");
const pokemon2Input = document.querySelector("#pokemon2");
const message = document.querySelector("#message");
const battleLog = document.querySelector("#battle-log");
const battleCount = document.querySelector("#battle-count");
const clearAllButton = document.querySelector("#clear-all");

let battles = [];

function updateCount() {
    const count = battles.length;
    battleCount.textContent = `${count} ${count === 1 ? "battle" : "battles"}`;
}

function showMessage(text) {
    message.textContent = text;
}

function createPokemonCard(pokemon, winner) {
    const card = document.createElement("div");
    card.classList.add("pokemon");

    const name = document.createElement("h4");
    name.textContent = pokemon.name;

    if (winner) {
        name.style.color = "green";
    }

    const image = document.createElement("img");
    image.setAttribute("src", pokemon.sprites.front_default);
    image.setAttribute("alt", pokemon.name);

    const types = document.createElement("p");
    types.textContent = "Types: " +
        pokemon.types.map(type => type.type.name).join(", ");

    const totalStats = pokemon.stats.reduce(
        (total, stat) => total + stat.base_stat,
        0
    );

    const stats = document.createElement("p");
    stats.textContent = `Total Stats: ${totalStats}`;

    card.appendChild(name);
    card.appendChild(image);
    card.appendChild(types);
    card.appendChild(stats);

    return card;
}

function addBattle(first, second) {
    const firstTotal = first.stats.reduce(
        (total, stat) => total + stat.base_stat,
        0
    );

    const secondTotal = second.stats.reduce(
        (total, stat) => total + stat.base_stat,
        0
    );

    let result;
    let firstWins = false;
    let secondWins = false;

    if (firstTotal > secondTotal) {
        result = `${first.name} wins!`;
        firstWins = true;
    } else if (secondTotal > firstTotal) {
        result = `${second.name} wins!`;
        secondWins = true;
    } else {
        result = "It's a tie!";
    }

    const battle = document.createElement("div");
    battle.classList.add("battle");

    const heading = document.createElement("h3");
    heading.textContent = result;

    const pokemonPair = document.createElement("div");
    pokemonPair.classList.add("pokemon-pair");

    pokemonPair.appendChild(createPokemonCard(first, firstWins));
    pokemonPair.appendChild(createPokemonCard(second, secondWins));

    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove";
    removeButton.type = "button";
    removeButton.classList.add("remove-button");

    removeButton.addEventListener("click", function () {
        battle.remove();
        battles = battles.filter(item => item !== battle);
        updateCount();
    });

    battle.appendChild(heading);
    battle.appendChild(pokemonPair);
    battle.appendChild(removeButton);

    battles.push(battle);
    battleLog.appendChild(battle);

    updateCount();
}

form.addEventListener("submit", function (event) {
    event.preventDefault();

    const firstName = pokemon1Input.value.trim().toLowerCase();
    const secondName = pokemon2Input.value.trim().toLowerCase();

    if (!firstName || !secondName) {
        showMessage("Please enter both Pokemon names.");
        return;
    }

    if (firstName === secondName) {
        showMessage("Please enter two different Pokemon.");
        return;
    }

    pokemon1Input.value = "";
    pokemon2Input.value = "";

    Promise.all([
        fetch(`https://pokeapi.co/api/v2/pokemon/${firstName}`),
        fetch(`https://pokeapi.co/api/v2/pokemon/${secondName}`)
    ])
        .then(function (responses) {
            const missing = [];

            if (!responses[0].ok) {
                missing.push(firstName);
            }

            if (!responses[1].ok) {
                missing.push(secondName);
            }

            if (missing.length > 0) {
                throw new Error(
                    `Could not find Pokemon: ${missing.join(" and ")}.`
                );
            }

            return Promise.all([
                responses[0].json(),
                responses[1].json()
            ]);
        })
        .then(function (pokemonData) {
            showMessage("");
            addBattle(pokemonData[0], pokemonData[1]);
        })
        .catch(function (error) {
            if (error instanceof TypeError) {
                showMessage("PokeAPI couldn't be reached. Check your connection.");
            } else {
                showMessage(error.message);
            }
        });
});

clearAllButton.addEventListener("click", function () {
    battles = [];
    battleLog.textContent = "";
    message.textContent = "";
    updateCount();
});
