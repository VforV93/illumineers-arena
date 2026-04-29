import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: STUDENT Whenever this character quests, you may return another chosen character of yours to your hand to gain 2 lore.
// flavor_text: Hmm.. what spell should I try next?

export default class ArthurWizardSApprentice extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '35_ROF',
            internalName: 'arthur_wizard\'s apprentice',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[STUDENT] Whenever this character quests, you may return another chosen character of yours to your hand to gain 2 lore.',
            optional: true,
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
            ifYouDo: () => ({
                title: 'Gain 2 lore.',
                immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
            }),
        });
    }
}
