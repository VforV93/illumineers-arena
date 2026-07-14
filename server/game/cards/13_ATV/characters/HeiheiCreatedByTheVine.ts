import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Botanical Remedy\ Whenever one of your Floodborn characters quests, you may move 1 damage from chosen character to chosen opposing character.
// flavor_text: A copy with even less sense than the original.

export default class HeiheiCreatedByTheVine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '54_ATV',
            internalName: 'heihei_created by the vine',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Botanical Remedy] Whenever one of your Floodborn characters quests, you may move 1 damage from chosen character to chosen opposing character.',
            optional: true,
            when: {
                onQuest: (event, context) => event.card?.isCharacter() && event.card.hasSomeSubtype(Subtype.Floodborn) && event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.moveDamage({
                amountToDistribute: 1,
                maxPerTarget: 1,
                canChooseNoTargets: false,
                controller: RelativePlayer.Opponent,
            }),
        });
    }
}
