import { CharacterCard } from '../../../core/card/CharacterCard';


export default class KuzcoPickyCustomer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '111_ATV',
            internalName: 'kuzco_picky customer',
        };
    }
}
