import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType } from '../../../core/Constants';

export default class LaunchpadTrustySidekick extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '177_WSP',
            internalName: 'launchpad_trusty sidekick',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[WHAT DID YOU NEED?] <EXERT> — Draw a card. Then, choose and discard a card unless you have a character named Darkwing Duck in play.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.draw({
                amount: 1
            }),
            ifYouDo: {
                title: 'Discard a card unless you have a character named Darkwing Duck in play',
                ifYouDoCondition: (context) => !context.player.hasCardInPlayWithTitle('Darkwing Duck', CardType.Character),
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand(
                    (context) => ({
                        target: context.player,
                        amount: 1
                    })
                )
            }
        });
    }
}


