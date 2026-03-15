import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: DUCK OF ACTION Whenever this character is challenged, you may return an action card that isn't a song card from your discard to your hand.
// flavor_text: Aye aye, Captain! I'll get it done.

export default class DonaldDuckLivelyPirate extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '98_ARI',
            internalName: 'donald duck_lively pirate',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[DUCK OF ACTION] Whenever this character is challenged, you may return an action card that isn\'t a song card from your discard to your hand.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.targets?.some((target) => target === context.source)
            },
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.UpTo,
                numCards: 1,
                cardTypeFilter: CardType.Action,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isAction() && !card.isSong(),
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
