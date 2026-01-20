import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class HeiheiBumblingRooster extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '75_URS',
            internalName: 'heihei_bumbling rooster'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[FATTEN YOU UP] When you play this character, if an opponent has more cards in their inkwell than you, you may put the top card of your deck into your inkwell facedown and exerted.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.opponent.inkwell.length > context.player.inkwell.length,
                onTrue: AbilityHelper.immediateEffects.inkCard({ target: context.player.getTopCardOfDeck() }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
