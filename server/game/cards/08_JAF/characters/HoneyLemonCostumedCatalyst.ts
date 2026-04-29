import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LET'S DO THIS! Whenever you play a Floodborn character, if you used Shift to play them, you may return chosen character to their player's hand.
export default class HoneyLemonCostumedCatalyst extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '111_JAF',
            internalName: 'honey lemon_costumed catalyst',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LET\'S DO THIS!] Whenever you play a Floodborn character, if you used Shift to play them, you may return chosen character to their player\'s hand.',
            when: {
                onShiftDeclared: (event, context) =>
                    event.context.player === context.source.owner &&
                    event.shiftingCharacter.hasSomeSubtype(Subtype.Floodborn),
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
