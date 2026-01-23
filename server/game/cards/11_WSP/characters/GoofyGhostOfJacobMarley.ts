import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GoofyGhostOfJacobMarley extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '83_WSP',
            internalName: 'goofy_ghost of jacob marley'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[GRAVE OUTCOME] When this character is banished, each opponent chooses and discards a card for each card that was under him.',
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: context.event.lastKnownInformation.numberOfCardsUnder
            }))
        });
    }
}
