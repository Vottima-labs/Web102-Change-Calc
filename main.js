// Write your JavaScript here
function handleClickEvent() {
    let amountDue = Number(document.getElementById("amount-due").value);
    let amountReceived = Number(document.getElementById("amount-received").value);
    let change = (amountReceived - amountDue) * 100;
    document.getElementById("totalChange").textContent = `Customer is owed $${(change / 100).toFixed(2)
        } `;
    let twenties = Math.floor(change / 2000);
    change %= 2000;
    let tens = Math.floor(change / 1000);
    change %= 1000;
    let fives = Math.floor(change / 500);
    change %= 500;
    let dollars = Math.floor(change / 100);
    change %= 100;
    let q = Math.floor(change / 25);
    change %= 25;
    let d = Math.floor(change / 10);
    change %= 10;
    let n = Math.floor(change / 5);
    change %= 5;
    let p = Math.round(change);
    document.getElementById("twenties-output").textContent = twenties + " Twenties";
        document.getElementById("tens-output").textContent = tens + " Tens";
        document.getElementById("fives-output").textContent = fives + " Fives";
        document.getElementById("dollars-output").textContent = dollars + " Dollars";
        document.getElementById("quarters-output").textContent = q + " quarters";
    document.getElementById("dimes-output").textContent = d + " dimes";
    document.getElementById("nickels-output").textContent = n + " nickels";
    document.getElementById("pennies-output").textContent = p + " pennies";
}
document.getElementById("calculate-change").onclick = handleClickEvent;
