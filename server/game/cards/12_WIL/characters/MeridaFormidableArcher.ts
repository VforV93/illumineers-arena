import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MeridaFormidableArcher extends CharacterCard {
    protected override getImplementationId () {
        return { id: '191_WIL', internalName: 'merida_formidable archer' };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Full Quiver] When you play this character, you may return an action card named Three Arrows from your discard to your hand.',
            targetResolver: {
                canChooseNoCards: true, cardTypeFilter: CardType.Action, controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard, cardCondition: (card) => card.hasName('Three Arrows'),
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
        registrar.addTriggeredAbility({
            title: '[Steady Aim] Whenever one of your actions deals damage to an opposing character, deal 2 damage to that character.',
            when: {
                [EventName.OnDamageDealt]: (event, context) =>
                    event.damageSource?.card?.isAction() &&
                    event.damageSource?.card?.controller === context.source.controller &&
                    event.card?.isCharacter() &&
                    event.card?.controller !== context.source.controller &&
                    event.amount > 0,
            },
            immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({ target: context.event.card, amount: 2 })),
        });
    }
}
