import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TREASURE FINDER Whenever this character quests, you pay 1 less for the next item you play this turn.
// flavor_text: A strange new world is the perfect place to make a strange new fortune!

export default class ScroogeMcduckUncleMoneybags extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '155_INK',
            internalName: 'scrooge mcduck_uncle moneybags',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[TREASURE FINDER] Whenever this character quests, you pay 1 less for the next item you play this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'discount the next item played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Item,
                    limit: AbilityLimit.perRound(1),
                    amount: 1,
                }),
            }),
        });
    }
}
