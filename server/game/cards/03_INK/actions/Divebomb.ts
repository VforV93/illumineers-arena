import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';
import * as Helpers from '../../../core/utils/Helpers';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Banish one of your characters with Reckless to banish chosen character with less {S} than that character.

export default class Divebomb extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '128_INK',
            internalName: 'divebomb',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish one of your characters with Reckless to banish chosen character with less <STRENGTH> than that character.',
            cost: [
                AbilityHelper.costs.defeat({
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Character,
                    cardCondition: (card) => card.hasSomeKeyword(KeywordName.Reckless),
                }, 'Choose a Reckless character to banish'),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => {
                    const sacrificed = Helpers.asArray(context.costs?.defeat)[0];
                    if (!sacrificed) {
                        return true;
                    }
                    return card.isCharacter() && sacrificed.isCharacter() && card.getStrength() < sacrificed.getStrength();
                },
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
