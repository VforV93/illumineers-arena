import { LocationCard } from '../../../core/card/LocationCard';


// flavor_text: Welcome to Agrabah, city of mystery, of enchantment, and the finest merchandise this side of the river. —Merchant

export default class AgrabahMarketplace extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '134_INK',
            internalName: 'agrabah_marketplace',
        };
    }
}
