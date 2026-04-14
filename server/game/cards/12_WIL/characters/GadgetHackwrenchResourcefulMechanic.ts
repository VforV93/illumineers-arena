import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Time to Tinker\ When you play this character, you may play an item with cost 3 or less for free. \Well Supplied\ Your characters with <Support> get +1 {L}.

export default class GadgetHackwrenchResourcefulMechanic extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '145_WIL',
            internalName: 'gadget hackwrench_resourceful mechanic',
        };
    }
}
