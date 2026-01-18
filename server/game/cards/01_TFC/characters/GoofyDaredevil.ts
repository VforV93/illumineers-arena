import { CharacterCard } from '../../../core/card/CharacterCard';


export default class GoofyDaredevil extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '111_TFC',
            internalName: 'goofy_daredevil',
        };
    }
}
