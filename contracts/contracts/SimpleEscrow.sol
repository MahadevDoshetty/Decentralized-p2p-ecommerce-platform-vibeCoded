// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * Minimal escrow keyed by an off-chain orderId.
 *
 * Flow:
 * - Buyer creates escrow with `createEscrow(orderId, seller)` and sends ETH.
 * - Buyer confirms delivery with `confirmDelivery(orderId)`.
 * - Seller withdraws with `withdraw(orderId)` after confirmation.
 */
contract SimpleEscrow {
    struct Escrow {
        address buyer;
        address seller;
        uint256 amount;
        bool confirmed;
        bool withdrawn;
    }

    mapping(uint256 => Escrow) public escrows;

    event EscrowCreated(uint256 indexed orderId, address indexed buyer, address indexed seller, uint256 amount);
    event DeliveryConfirmed(uint256 indexed orderId);
    event Withdrawn(uint256 indexed orderId, address indexed seller, uint256 amount);

    function createEscrow(uint256 orderId, address seller) external payable {
        require(seller != address(0), "seller=0");
        require(msg.value > 0, "value=0");
        Escrow storage e = escrows[orderId];
        require(e.buyer == address(0), "order exists");

        escrows[orderId] = Escrow({
            buyer: msg.sender,
            seller: seller,
            amount: msg.value,
            confirmed: false,
            withdrawn: false
        });

        emit EscrowCreated(orderId, msg.sender, seller, msg.value);
    }

    function confirmDelivery(uint256 orderId) external {
        Escrow storage e = escrows[orderId];
        require(e.buyer != address(0), "missing");
        require(msg.sender == e.buyer, "not buyer");
        require(!e.confirmed, "already confirmed");
        require(!e.withdrawn, "already withdrawn");

        e.confirmed = true;
        emit DeliveryConfirmed(orderId);
    }

    function withdraw(uint256 orderId) external {
        Escrow storage e = escrows[orderId];
        require(e.buyer != address(0), "missing");
        require(msg.sender == e.seller, "not seller");
        require(e.confirmed, "not confirmed");
        require(!e.withdrawn, "already withdrawn");

        e.withdrawn = true;
        uint256 amount = e.amount;
        e.amount = 0;

        (bool ok, ) = payable(msg.sender).call{value: amount}("");
        require(ok, "transfer failed");

        emit Withdrawn(orderId, msg.sender, amount);
    }
}

