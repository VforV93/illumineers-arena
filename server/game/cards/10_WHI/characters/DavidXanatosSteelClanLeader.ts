import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class DavidXanatosSteelClanLeader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '184_WHI',
            internalName: 'david xanatos_steel clan leader',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[MINOR INCONVENIENCE] When you play this character, you may choose and discard a card to deal 2 damage to chosen character.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player,
                amount: 1
            })),
            ifYouDo: {
                title: 'Deal 2 damage to chosen character',
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: WildcardRelativePlayer.Any,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
                }
            }
        });
    }
}
