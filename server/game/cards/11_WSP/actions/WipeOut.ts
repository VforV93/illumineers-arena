import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class WipeOut extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '165_WSP',
            internalName: 'wipe out!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Put chosen character with Bodyguard or item into their player\'s inkwell facedown and exerted.',
            targetResolver: {
                cardTypeFilter: [CardType.Character, CardType.Item],
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyPlay,
                cardCondition: (card) => card.isItem() || (card.isCharacter() && card.hasSomeKeyword(KeywordName.Bodyguard)),
                immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({ target: context.target }))
            }
        });
    }
}
