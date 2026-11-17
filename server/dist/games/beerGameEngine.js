"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BACKLOG_COST_PER_CASE = exports.HOLDING_COST_PER_CASE = exports.SHOCK_DEMAND = exports.SHOCK_WEEK = exports.INITIAL_THROUGHPUT = exports.INITIAL_INVENTORY = void 0;
exports.getCustomerDemand = getCustomerDemand;
exports.createInitialSector = createInitialSector;
exports.initializeSupplyChain = initializeSupplyChain;
exports.advanceBeerGameWeek = advanceBeerGameWeek;
exports.INITIAL_INVENTORY = 12;
exports.INITIAL_THROUGHPUT = 4;
exports.SHOCK_WEEK = 4;
exports.SHOCK_DEMAND = 8;
exports.HOLDING_COST_PER_CASE = 0.5;
exports.BACKLOG_COST_PER_CASE = 1.0;
function getCustomerDemand(week) {
    return week < exports.SHOCK_WEEK ? exports.INITIAL_THROUGHPUT : exports.SHOCK_DEMAND;
}
function createInitialSector(roleId, playerId, playerName) {
    return {
        roleId,
        playerId,
        playerName,
        inventory: exports.INITIAL_INVENTORY,
        backlog: 0,
        pipelineShipments: [exports.INITIAL_THROUGHPUT, exports.INITIAL_THROUGHPUT],
        pipelineOrders: [exports.INITIAL_THROUGHPUT, exports.INITIAL_THROUGHPUT],
        currentIncomingOrder: exports.INITIAL_THROUGHPUT,
        currentIncomingDelivery: exports.INITIAL_THROUGHPUT,
        lastOrderPlaced: exports.INITIAL_THROUGHPUT,
        submittedOrderThisWeek: undefined,
        cumulativeCost: 0,
        history: [
            {
                week: 0,
                demand: exports.INITIAL_THROUGHPUT,
                shipped: exports.INITIAL_THROUGHPUT,
                inventory: exports.INITIAL_INVENTORY,
                backlog: 0,
                orderPlaced: exports.INITIAL_THROUGHPUT,
                cost: 0,
            },
        ],
    };
}
function initializeSupplyChain(playersByRole) {
    return {
        teamId: 'team-1',
        teamName: 'Supply Chain Team',
        currentWeek: 1,
        totalTeamCost: 0,
        sectors: {
            retailer: createInitialSector('retailer', playersByRole.retailer?.id, playersByRole.retailer?.name),
            wholesaler: createInitialSector('wholesaler', playersByRole.wholesaler?.id, playersByRole.wholesaler?.name),
            distributor: createInitialSector('distributor', playersByRole.distributor?.id, playersByRole.distributor?.name),
            factory: createInitialSector('factory', playersByRole.factory?.id, playersByRole.factory?.name),
        },
    };
}
/**
 * Executes one week in the MIT Beer Game simulation.
 * Moves orders upstream, moves shipments downstream, calculates stockouts/holding costs.
 */
function advanceBeerGameWeek(chain) {
    const week = chain.currentWeek;
    const customerDemand = getCustomerDemand(week);
    const { retailer, wholesaler, distributor, factory } = chain.sectors;
    // 1. Gather orders placed by players this week (default to 4 or previous order if unsubmitted)
    const retOrder = retailer.submittedOrderThisWeek ?? retailer.lastOrderPlaced ?? 4;
    const whoOrder = wholesaler.submittedOrderThisWeek ?? wholesaler.lastOrderPlaced ?? 4;
    const disOrder = distributor.submittedOrderThisWeek ?? distributor.lastOrderPlaced ?? 4;
    const facOrder = factory.submittedOrderThisWeek ?? factory.lastOrderPlaced ?? 4;
    retailer.lastOrderPlaced = retOrder;
    wholesaler.lastOrderPlaced = whoOrder;
    distributor.lastOrderPlaced = disOrder;
    factory.lastOrderPlaced = facOrder;
    // Reset submitted flags for next week
    retailer.submittedOrderThisWeek = undefined;
    wholesaler.submittedOrderThisWeek = undefined;
    distributor.submittedOrderThisWeek = undefined;
    factory.submittedOrderThisWeek = undefined;
    // 2. Incoming deliveries arriving this week (shift from pipelineShipments)
    const retDelivery = retailer.pipelineShipments.shift() ?? 0;
    const whoDelivery = wholesaler.pipelineShipments.shift() ?? 0;
    const disDelivery = distributor.pipelineShipments.shift() ?? 0;
    const facDelivery = factory.pipelineShipments.shift() ?? 0;
    retailer.currentIncomingDelivery = retDelivery;
    wholesaler.currentIncomingDelivery = whoDelivery;
    distributor.currentIncomingDelivery = disDelivery;
    factory.currentIncomingDelivery = facDelivery;
    // Add delivery to inventory
    retailer.inventory += retDelivery;
    wholesaler.inventory += whoDelivery;
    distributor.inventory += disDelivery;
    factory.inventory += facDelivery;
    // 3. Incoming orders arriving this week (shift from pipelineOrders)
    // Retailer receives external customer demand directly this week
    retailer.currentIncomingOrder = customerDemand;
    const whoOrderArriving = wholesaler.pipelineOrders.shift() ?? 4;
    const disOrderArriving = distributor.pipelineOrders.shift() ?? 4;
    const facOrderArriving = factory.pipelineOrders.shift() ?? 4;
    wholesaler.currentIncomingOrder = whoOrderArriving;
    distributor.currentIncomingOrder = disOrderArriving;
    factory.currentIncomingOrder = facOrderArriving;
    // 4. Fulfill demand and calculate backlog
    // A. Retailer fulfillment
    const retReq = retailer.currentIncomingOrder + retailer.backlog;
    const retShipped = Math.min(retailer.inventory, retReq);
    retailer.inventory -= retShipped;
    retailer.backlog = retReq - retShipped;
    // B. Wholesaler fulfillment
    const whoReq = wholesaler.currentIncomingOrder + wholesaler.backlog;
    const whoShipped = Math.min(wholesaler.inventory, whoReq);
    wholesaler.inventory -= whoShipped;
    wholesaler.backlog = whoReq - whoShipped;
    // C. Distributor fulfillment
    const disReq = distributor.currentIncomingOrder + distributor.backlog;
    const disShipped = Math.min(distributor.inventory, disReq);
    distributor.inventory -= disShipped;
    distributor.backlog = disReq - disShipped;
    // D. Factory fulfillment
    const facReq = factory.currentIncomingOrder + factory.backlog;
    const facShipped = Math.min(factory.inventory, facReq);
    factory.inventory -= facShipped;
    factory.backlog = facReq - facShipped;
    // 5. Update Shipments Downstream Pipeline (2-week shipping delay)
    // Factory ships to Distributor
    distributor.pipelineShipments.push(facShipped);
    // Distributor ships to Wholesaler
    wholesaler.pipelineShipments.push(disShipped);
    // Wholesaler ships to Retailer
    retailer.pipelineShipments.push(whoShipped);
    // Factory production delay (brewing beer ordered: 2-week delay to factory inventory)
    factory.pipelineShipments.push(facOrder);
    // 6. Update Orders Upstream Pipeline (2-week order processing delay)
    // Retailer order moves to Wholesaler pipeline
    wholesaler.pipelineOrders.push(retOrder);
    // Wholesaler order moves to Distributor pipeline
    distributor.pipelineOrders.push(whoOrder);
    // Distributor order moves to Factory pipeline
    factory.pipelineOrders.push(disOrder);
    // 7. Calculate Costs
    const calcCost = (inv, back) => inv * exports.HOLDING_COST_PER_CASE + back * exports.BACKLOG_COST_PER_CASE;
    const retCost = calcCost(retailer.inventory, retailer.backlog);
    const whoCost = calcCost(wholesaler.inventory, wholesaler.backlog);
    const disCost = calcCost(distributor.inventory, distributor.backlog);
    const facCost = calcCost(factory.inventory, factory.backlog);
    retailer.cumulativeCost += retCost;
    wholesaler.cumulativeCost += whoCost;
    distributor.cumulativeCost += disCost;
    factory.cumulativeCost += facCost;
    chain.totalTeamCost =
        retailer.cumulativeCost +
            wholesaler.cumulativeCost +
            distributor.cumulativeCost +
            factory.cumulativeCost;
    // 8. Record History for debrief graphing
    retailer.history.push({
        week,
        demand: customerDemand,
        shipped: retShipped,
        inventory: retailer.inventory,
        backlog: retailer.backlog,
        orderPlaced: retOrder,
        cost: retCost,
    });
    wholesaler.history.push({
        week,
        demand: wholesaler.currentIncomingOrder,
        shipped: whoShipped,
        inventory: wholesaler.inventory,
        backlog: wholesaler.backlog,
        orderPlaced: whoOrder,
        cost: whoCost,
    });
    distributor.history.push({
        week,
        demand: distributor.currentIncomingOrder,
        shipped: disShipped,
        inventory: distributor.inventory,
        backlog: distributor.backlog,
        orderPlaced: disOrder,
        cost: disCost,
    });
    factory.history.push({
        week,
        demand: factory.currentIncomingOrder,
        shipped: facShipped,
        inventory: factory.inventory,
        backlog: factory.backlog,
        orderPlaced: facOrder,
        cost: facCost,
    });
    chain.currentWeek++;
    return chain;
}
