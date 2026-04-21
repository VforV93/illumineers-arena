import { CharacterCard } from '../../../core/card/CharacterCard';


// flavor_text: "Watch what yer doin'. Ya nearly put me through a wall with that sneeze! Ya wanna bring the whole mine down?!"

export default class GrumpySoreheadedMiner extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '41_WIL',
            internalName: 'grumpy_soreheaded miner',
        };
    }
}
