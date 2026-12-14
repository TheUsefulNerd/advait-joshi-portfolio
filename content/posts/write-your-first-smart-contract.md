---
title: "Write Your First Smart Contract"
slug: "write-your-first-smart-contract"
description: "Build a Buy Me a Coffee contract in Solidity that accepts ETH tips, stores messages on-chain and lets the owner withdraw, then deploy it on Remix."
date: "2025-06-19"
category: tech
tags: ["Blockchain", "Solidity", "Tutorial"]
---
## Introduction

In this post, I’ll walk you through your **very first smart contract** in a way that actually makes sense — no PhD required.

## Concept

If you're a creator, developer, or just curious about Web3, you've probably heard about Ethereum smart contracts. But reading about them isn't enough — **you need to build one**.

This isn’t a boring “Hello World” contract. In this post, we’ll build a fully functional Ethereum smart contract where:

- People can send ETH (like a tip)
- They can leave a name and message
- Messages are stored publicly, forever
- You (the creator) can withdraw the funds anytime

## What We'll Use

- **Solidity** (the language of Ethereum)
- **Remix IDE** (runs in your browser, no setup)
- **MetaMask** + a testnet (optional, if you want to go live)

> Don’t get demotivated if you don’t understand the terminology. You can always google the terms and dive deeper.

## The Idea

You’re a writer. Someone reads your post and loves it.

They click “Buy me a coffee,” tip you 0.01 ETH, and leave this note:

> “Keep writing! - Alice”

That message is now **permanently stored on the blockchain**, and the ETH goes straight to you — no middleman.

## Smart Contract

Create a new file on Remix called `BuyMeACoffee.sol` and paste this:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract BuyMeACoffee {
    address public owner;

    struct Memo {
        address from;
        uint256 amount;
        string name;
        string message;
    }

    Memo[] public memos;

    constructor() {
        owner = msg.sender;
    }

    function buyCoffee(string memory name, string memory message) public payable {
        require(msg.value > 0, "Send some ETH!");
        memos.push(Memo(msg.sender, msg.value, name, message));
    }

    function withdrawTips() public {
        require(msg.sender == owner, "Not the owner");
        payable(owner).transfer(address(this).balance);
    }

    function getMemos() public view returns (Memo[] memory) {
        return memos;
    }
}
```

## Code Explanation

This contract may look small, but it introduces you to **almost everything that matters** when learning Solidity for the first time. Let’s break it down conceptually:

### Ownership: Who Controls the Contract?

When the contract is deployed, we store the deployer’s wallet address as the `owner`. This lets us add special permissions later

For example, only the owner can withdraw the ETH people send.

```solidity
owner = msg.sender;
```

Here, `msg.sender` is the address of the person interacting with the contract — in this case, the person deploying it.

### Structs & Arrays: How We Store Tips

We define a `Memo` — a little container that holds a supporter’s:

- Wallet address
- The amount they sent
- Their name
- Their message

Then we store each of these in an array called `memos`.

```solidity
struct Memo { ... }
Memo[] public memos;
```

This is like saving a list of transactions or thank-you notes — and it’s all public and permanent.

### Receiving ETH: Accepting Payments

The `buyCoffee()` function is marked `payable`, which means it can receive ETH.

```solidity
function buyCoffee(...) public payable { ... }
```

We use `require(msg.value > 0)` to make sure the person actually sends some ETH — otherwise the transaction fails.

### Access Control: Who Can Withdraw?

To keep things secure, only the owner (you) can withdraw the tips.

```solidity
require(msg.sender == owner, "Not the owner");
```

This makes sure that no random person on the internet can empty your tip jar.

### Reading Data: Viewing the Supporters

Finally, anyone can call `getMemos()` to see all the tips and messages left for you. This function doesn’t cost any gas because it’s a `view` — it doesn’t change the blockchain.

```solidity
function getMemos() public view returns (...) { ... }
```

It’s a read-only window into your list of memos.

In short:

> You’re learning how to store data, accept payments, control access, and read from the blockchain — **core building blocks of every smart contract**.

## How to Deploy on Remix

- Go to [https://remix.ethereum.org](https://remix.ethereum.org)
- Create a new file: `BuyMeACoffee.sol`
- Paste the code
- Go to the **Solidity Compiler** tab and hit "Compile"
- Go to the **Deploy & Run Transactions** tab:

  - Environment: `JavaScript VM` for local testing OR `Injected Web3` to use MetaMask

- Click **Deploy**
- Once deployed, test it:

  - Use `buyCoffee()` to send ETH and a message
  - Use `getMemos()` to see what was sent
  - Use `withdrawTips()` to pull your ETH out

## Final Thoughts

You just wrote a real smart contract that accepts ETH and stores messages — that’s a big first step. It’s simple, but powerful. Now that you’ve seen what’s possible, go build more. This is just the beginning.

---

Thanks for reading! Feel free to share:)

---

*Originally published on [The Nerd's Library](https://thenerdslibrary.substack.com/p/write-your-first-smart-contract), my Substack.*
