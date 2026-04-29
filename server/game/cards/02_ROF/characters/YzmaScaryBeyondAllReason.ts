import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 4 (You may pay 4 to play this on top of one of your characters named Yzma.) CRUEL IRONY When you play this character, shuffle another chosen character card into their player's deck. That player draws 2 cards.

export default class YzmaScaryBeyondAllReason extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '60_ROF',
            internalName: 'yzma_scary beyond all reason',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[CRUEL IRONY] When you play this character, shuffle another chosen character card into their player\'s deck. That player draws 2 cards.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({ shuffle: true }),
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'That player draws 2 cards.',
                immediateEffect: AbilityHelper.immediateEffects.draw((ctx) => ({
                    target: [ifYouDoContext.target ? (Array.isArray(ifYouDoContext.target) ? ifYouDoContext.target[0] : ifYouDoContext.target).controller : ctx.player],
                    amount: 2,
                })),
            }),
        });
    }
}
