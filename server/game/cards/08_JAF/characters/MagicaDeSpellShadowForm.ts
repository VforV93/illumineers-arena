import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: DANCE OF DARKNESS When you play this character, you may return another chosen character of yours to your hand to draw a card.
export default class MagicaDeSpellShadowForm extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '66_JAF',
            internalName: 'magica de spell_shadow form',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[DANCE OF DARKNESS] When you play this character, you may return another chosen character of yours to your hand to draw a card.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card.isCharacter() && card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
            ifYouDo: {
                title: 'Draw a card.',
                immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
            },
        });
    }
}

